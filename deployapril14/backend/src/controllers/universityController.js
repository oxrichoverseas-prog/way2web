const { University, Course, UniversityGallery } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Helper: transform relative logo paths to full absolute URLs
function addLogoUrl(uni, req) {
  if (!uni) return uni;
  const data = uni.toJSON ? uni.toJSON() : { ...uni };
  if (data.logo && !data.logo.startsWith('http')) {
    const base = `${req.protocol}://${req.get('host')}`;
    data.logo = `${base}${data.logo}`;
  }
  return data;
}

// Get all universities with filters
exports.getUniversities = async (req, res) => {
  try {
    const {
      page = 1, limit = 12, country, state, course, fee_min, fee_max,
      ranking_max, search, type, featured, scroll, sort = 'ranking'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { is_active: true };

    if (country) where.country = country;
    if (state) where.state = state;
    if (type) where.type = type;
    if (featured === 'true') where.is_featured = true;
    if (scroll === 'true') where.show_on_home_scroll = true;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { country: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } },
        { state: { [Op.like]: `%${search}%` } }
      ];
    }
    if (fee_min) where.tuition_fee_min = { [Op.gte]: parseFloat(fee_min) };
    if (fee_max) where.tuition_fee_max = { [Op.lte]: parseFloat(fee_max) };
    if (ranking_max) where.ranking = { [Op.lte]: parseInt(ranking_max) };

    const order = [];
    switch (sort) {
      case 'ranking': order.push(['ranking', 'ASC']); break;
      case 'fee_low': order.push(['tuition_fee_min', 'ASC']); break;
      case 'fee_high': order.push(['tuition_fee_max', 'DESC']); break;
      case 'name': order.push(['name', 'ASC']); break;
      default: order.push(['ranking', 'ASC']);
    }

    const include = [{ model: Course, as: 'courses', required: false }];
    if (course) {
      include[0].where = { name: { [Op.like]: `%${course}%` } };
      include[0].required = true;
    }

    const { count, rows } = await University.findAndCountAll({
      where,
      include,
      order,
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true
    });

    res.json({
      success: true,
      data: {
        universities: rows.map(u => addLogoUrl(u, req)),
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get universities error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get single university
exports.getUniversity = async (req, res) => {
  try {
    const university = await University.findOne({
      where: { 
        [Op.or]: [{ id: req.params.id }, { slug: req.params.id }],
        is_active: true
      },
      include: [
        { model: Course, as: 'courses', where: { is_active: true }, required: false },
        { model: UniversityGallery, as: 'gallery', required: false, order: [['sort_order', 'ASC']] }
      ]
    });

    if (!university) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    res.json({ success: true, data: addLogoUrl(university, req) });
  } catch (error) {
    console.error('Get university error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get featured universities
exports.getFeaturedUniversities = async (req, res) => {
  try {
    const universities = await University.findAll({
      where: { is_featured: true, is_active: true },
      include: [{ model: Course, as: 'courses', required: false }],
      limit: 8,
      order: [
        [require('sequelize').literal("CASE WHEN logo IS NOT NULL AND logo != '' THEN 0 ELSE 1 END"), 'ASC'],
        ['ranking', 'ASC']
      ]
    });

    res.json({ success: true, data: universities.map(u => addLogoUrl(u, req)) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get countries list
exports.getCountries = async (req, res) => {
  try {
    const countries = await University.findAll({
      attributes: ['country', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
      where: { is_active: true },
      group: ['country'],
      order: [[require('sequelize').fn('COUNT', require('sequelize').col('id')), 'DESC']]
    });

    res.json({ success: true, data: countries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get states list (for Indian universities filtering)
exports.getStates = async (req, res) => {
  try {
    const states = await University.findAll({
      attributes: ['state', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
      where: { is_active: true, state: { [Op.ne]: null } },
      group: ['state'],
      order: [['state', 'ASC']]
    });

    res.json({ success: true, data: states });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Create university
exports.createUniversity = async (req, res) => {
  try {
    const slug = req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existing = await University.findOne({ where: { slug } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'University with similar name already exists.' });
    }

    const university = await University.create({ ...req.body, slug });
    res.status(201).json({ success: true, message: 'University created.', data: university });
  } catch (error) {
    console.error('Create university error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Update university
exports.updateUniversity = async (req, res) => {
  try {
    const university = await University.findByPk(req.params.id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    if (req.body.name && req.body.name !== university.name) {
      req.body.slug = req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }

    await university.update(req.body);
    res.json({ success: true, message: 'University updated.', data: university });
  } catch (error) {
    console.error('Update university error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Delete university
exports.deleteUniversity = async (req, res) => {
  try {
    const university = await University.findByPk(req.params.id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    await university.update({ is_active: false });
    res.json({ success: true, message: 'University deactivated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Upload university logo
exports.uploadLogo = async (req, res) => {
  try {
    const university = await University.findByPk(req.params.id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No logo file uploaded.' });
    }

    // Delete old logo file if it exists and is a local file
    if (university.logo && !university.logo.startsWith('http')) {
      const oldPath = path.join(__dirname, '../../', university.logo.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch (e) { console.log('Could not delete old logo:', e.message); }
      }
    }

    // Set new logo path
    const logoPath = `/uploads/university-logos/${req.file.filename}`;
    await university.update({ logo: logoPath });

    const base = `${req.protocol}://${req.get('host')}`;
    res.json({
      success: true,
      message: 'Logo updated successfully.',
      data: { logo: `${base}${logoPath}` }
    });
  } catch (error) {
    console.error('Upload logo error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Course CRUD
exports.createCourse = async (req, res) => {
  try {
    const slug = req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const course = await Course.create({ ...req.body, slug });
    res.status(201).json({ success: true, message: 'Course created.', data: course });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    await course.update(req.body);
    res.json({ success: true, message: 'Course updated.', data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    await course.update({ is_active: false });
    res.json({ success: true, message: 'Course deactivated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Gallery: Get images for a university
exports.getGallery = async (req, res) => {
  try {
    const images = await UniversityGallery.findAll({
      where: { university_id: req.params.id },
      order: [['sort_order', 'ASC'], ['createdAt', 'DESC']]
    });
    res.json({ success: true, data: images });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Gallery: Upload images
exports.uploadGalleryImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No images provided.' });
    }

    const university = await University.findByPk(req.params.id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    const existingCount = await UniversityGallery.count({ where: { university_id: req.params.id } });

    const images = await Promise.all(
      req.files.map((file, idx) => {
        const imageUrl = `/uploads/gallery/${file.filename}`;
        return UniversityGallery.create({
          university_id: req.params.id,
          image_url: imageUrl,
          caption: req.body.captions?.[idx] || '',
          sort_order: existingCount + idx
        });
      })
    );

    res.status(201).json({ success: true, message: `${images.length} image(s) uploaded.`, data: images });
  } catch (error) {
    console.error('Gallery upload error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Gallery: Delete image
exports.deleteGalleryImage = async (req, res) => {
  try {
    const image = await UniversityGallery.findByPk(req.params.imageId);
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '../../', image.image_url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await image.destroy();
    res.json({ success: true, message: 'Image deleted.' });
  } catch (error) {
    console.error('Gallery delete error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

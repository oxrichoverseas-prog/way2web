const { Application, ApplicationUniversity, University, Course, Student, Document } = require('../models');
const { Op } = require('sequelize');

// Create application
exports.createApplication = async (req, res) => {
  try {
    const { personal_details, academic_history, test_scores, statement_of_purpose, university_ids, total_fee: reqTotalFee, payment_status, status: reqStatus } = req.body;

    const application = await Application.create({
      student_id: req.userId,
      personal_details,
      academic_history,
      test_scores,
      statement_of_purpose,
      status: reqStatus || 'draft',
      payment_status: payment_status || 'pending',
      submitted_at: reqStatus === 'submitted' ? new Date() : null,
    });

    // Add universities to application
    if (university_ids && university_ids.length > 0) {
      const appUniversities = [];
      let totalFee = 0;

      for (const item of university_ids) {
        const university = await University.findByPk(item.university_id);
        if (university) {
          appUniversities.push({
            application_id: application.id,
            university_id: item.university_id,
            course_id: item.course_id || null,
            application_fee: university.application_fee,
            status: 'pending'
          });
          totalFee += parseFloat(university.application_fee || 0);
        }
      }

      if (appUniversities.length > 0) {
        await ApplicationUniversity.bulkCreate(appUniversities);
      }
      await application.update({ total_fee: totalFee > 0 ? totalFee : (reqTotalFee || 0) });
    }

    const fullApplication = await Application.findByPk(application.id, {
      include: [{
        model: ApplicationUniversity,
        as: 'applicationUniversities',
        include: [
          { model: University, as: 'university' },
          { model: Course, as: 'course' }
        ]
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Application created.',
      data: fullApplication
    });
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get student's applications
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { student_id: req.userId },
      include: [{
        model: ApplicationUniversity,
        as: 'applicationUniversities',
        include: [
          { model: University, as: 'university', attributes: ['id', 'name', 'country', 'logo'] },
          { model: Course, as: 'course', attributes: ['id', 'name', 'level'] }
        ]
      }],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, data: applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get single application
exports.getApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: { id: req.params.id, student_id: req.userId },
      include: [
        {
          model: ApplicationUniversity,
          as: 'applicationUniversities',
          include: [
            { model: University, as: 'university' },
            { model: Course, as: 'course' }
          ]
        },
        { model: Document, as: 'documents' }
      ]
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    res.json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Update application
exports.updateApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: { id: req.params.id, student_id: req.userId }
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (!['draft'].includes(application.status)) {
      return res.status(400).json({ success: false, message: 'Only draft applications can be updated.' });
    }

    const allowedFields = ['personal_details', 'academic_history', 'test_scores', 'statement_of_purpose', 'additional_info'];
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    await application.update(updates);
    res.json({ success: true, message: 'Application updated.', data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Submit application
exports.submitApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: { id: req.params.id, student_id: req.userId },
      include: [{ model: ApplicationUniversity, as: 'applicationUniversities' }]
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (application.status !== 'draft') {
      return res.status(400).json({ success: false, message: 'Application is already submitted.' });
    }

    if (application.payment_status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Payment must be completed before submission.' });
    }

    await application.update({
      status: 'submitted',
      submitted_at: new Date()
    });

    // Update all application universities to submitted
    await ApplicationUniversity.update(
      { status: 'submitted', submitted_at: new Date() },
      { where: { application_id: application.id } }
    );

    // TODO: Trigger automation bot here

    res.json({ success: true, message: 'Application submitted successfully.', data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Get all applications
exports.getAllApplications = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;

    const include = [{
      model: Student,
      as: 'student',
      attributes: ['id', 'first_name', 'last_name', 'email']
    }, {
      model: ApplicationUniversity,
      as: 'applicationUniversities',
      include: [{ model: University, as: 'university', attributes: ['id', 'name', 'country'] }]
    }];

    if (search) {
      include[0].where = {
        [Op.or]: [
          { first_name: { [Op.iLike]: `%${search}%` } },
          { last_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ]
      };
    }

    const { count, rows } = await Application.findAndCountAll({
      where,
      include,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true
    });

    res.json({
      success: true,
      data: {
        applications: rows,
        pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) }
      }
    });
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Update application status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const application = await Application.findByPk(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const updates = { status };
    if (notes) updates.notes = notes;
    await application.update(updates);

    res.json({ success: true, message: 'Application status updated.', data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const router = require('express').Router();
const { upload, setUploadDir } = require('../middleware/upload');
const MasterApplication = require('../models/MasterApplication');
const { authenticate, isAdmin } = require('../middleware/auth');
const { University, Payment, Student } = require('../models');
const { Op } = require('sequelize');

// Authenticated Student: Get my applications (by logged-in user's email OR student_id)
router.get('/my', authenticate, async (req, res) => {
  try {
    const userEmail = req.user.email;
    const userId = req.userId;
    const apps = await MasterApplication.findAll({
      where: {
        [Op.or]: [
          { email: userEmail },
          ...(userId ? [{ student_id: userId }] : []),
        ]
      },
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, data: apps });
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Authenticated Student: Update own application
router.put('/my/:id', authenticate,
  setUploadDir('master-applications'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'signature', maxCount: 1 },
    { name: 'tenth_marksheet', maxCount: 1 },
    { name: 'twelfth_marksheet', maxCount: 1 },
    { name: 'transfer_certificate', maxCount: 1 },
    { name: 'migration_certificate', maxCount: 1 },
    { name: 'id_proof', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const app = await MasterApplication.findByPk(req.params.id);
      if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
      // Verify ownership by email
      if (app.email !== req.user.email) {
        return res.status(403).json({ success: false, message: 'You can only edit your own application.' });
      }
      // Don't allow editing if already completed
      if (['completed', 'rejected'].includes(app.status)) {
        return res.status(400).json({ success: false, message: 'This application can no longer be edited.' });
      }

      // Update text fields
      const editableFields = [
        'full_name', 'date_of_birth', 'gender', 'nationality', 'resident_status',
        'aadhar_number', 'email', 'mobile_numbers', 'alternate_mobile',
        'permanent_address', 'correspondence_address',
        'father_name', 'father_occupation', 'father_mobile', 'father_email',
        'mother_name', 'mother_contact',
        'tenth_school', 'tenth_board', 'tenth_year', 'tenth_percentage',
        'twelfth_school', 'twelfth_board', 'twelfth_year', 'twelfth_stream',
        'twelfth_first_year_marks', 'twelfth_total_percentage',
        'universities_count', 'university_1', 'university_2', 'university_3',
        'course_preference', 'specialization', 'admission_mode',
        'hostel_requirement', 'student_signature', 'parent_signature',
      ];
      editableFields.forEach(field => {
        if (req.body[field] !== undefined) app[field] = req.body[field];
      });

      // Update file paths
      if (req.files) {
        const fileFields = ['photo', 'signature', 'tenth_marksheet', 'twelfth_marksheet', 'transfer_certificate', 'migration_certificate', 'id_proof'];
        fileFields.forEach(f => {
          if (req.files[f] && req.files[f][0]) app[`${f}_path`] = req.files[f][0].path.replace(/\\/g, '/');
        });
      }

      await app.save();
      res.json({ success: true, message: 'Application updated successfully.', data: app });
    } catch (error) {
      console.error('Update my application error:', error);
      res.status(500).json({ success: false, message: 'Failed to update application.' });
    }
  }
);

// Public: Submit master application (optionally captures logged-in student)
router.post(
  '/submit',
  setUploadDir('master-applications'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'signature', maxCount: 1 },
    { name: 'tenth_marksheet', maxCount: 1 },
    { name: 'twelfth_marksheet', maxCount: 1 },
    { name: 'transfer_certificate', maxCount: 1 },
    { name: 'migration_certificate', maxCount: 1 },
    { name: 'id_proof', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const data = req.body;
      const files = req.files || {};

      // Try to extract student_id from token if present (optional auth)
      let studentId = null;
      try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const jwt = require('jsonwebtoken');
          const token = authHeader.split(' ')[1];
          const decoded = jwt.verify(token, require('../config').jwt.secret);
          studentId = decoded.userId || decoded.id;
        }
      } catch {}

      const getFilePath = (fieldName) => {
        if (files[fieldName] && files[fieldName][0]) {
          return `/uploads/master-applications/${files[fieldName][0].filename}`;
        }
        return null;
      };

      const application = await MasterApplication.create({
        full_name: data.full_name,
        date_of_birth: data.date_of_birth,
        gender: data.gender,
        nationality: data.nationality,
        resident_status: data.resident_status,
        aadhar_number: data.aadhar_number,
        email: data.email,
        mobile_numbers: data.mobile_numbers,
        alternate_mobile: data.alternate_mobile || null,
        permanent_address: data.permanent_address,
        correspondence_address: data.correspondence_address || null,
        father_name: data.father_name,
        father_occupation: data.father_occupation,
        father_mobile: data.father_mobile,
        father_email: data.father_email,
        mother_name: data.mother_name,
        mother_contact: data.mother_contact || null,
        tenth_school: data.tenth_school,
        tenth_board: data.tenth_board,
        tenth_year: data.tenth_year,
        tenth_percentage: data.tenth_percentage,
        twelfth_school: data.twelfth_school,
        twelfth_board: data.twelfth_board,
        twelfth_year: data.twelfth_year,
        twelfth_stream: data.twelfth_stream,
        twelfth_first_year_marks: data.twelfth_first_year_marks,
        twelfth_total_percentage: data.twelfth_total_percentage,
        universities_count: data.universities_count,
        university_1: data.university_1,
        university_2: data.university_2 || null,
        university_3: data.university_3 || null,
        university_4: data.university_4 || null,
        university_5: data.university_5 || null,
        university_6: data.university_6 || null,
        university_7: data.university_7 || null,
        university_8: data.university_8 || null,
        university_9: data.university_9 || null,
        university_10: data.university_10 || null,
        course_preference: data.course_preference,
        specialization: data.specialization,
        admission_mode: data.admission_mode,
        hostel_requirement: data.hostel_requirement,
        declaration_agreed: data.declaration_agreed === 'true' || data.declaration_agreed === true,
        student_signature: data.student_signature,
        parent_signature: data.parent_signature || null,
        photo_path: getFilePath('photo'),
        signature_path: getFilePath('signature'),
        tenth_marksheet_path: getFilePath('tenth_marksheet'),
        twelfth_marksheet_path: getFilePath('twelfth_marksheet'),
        transfer_certificate_path: getFilePath('transfer_certificate'),
        migration_certificate_path: getFilePath('migration_certificate'),
        id_proof_path: getFilePath('id_proof'),
        student_id: studentId,
      });

      res.status(201).json({
        success: true,
        message: 'Application submitted successfully!',
        data: {
          application_number: application.application_number,
          tracking_id: application.tracking_id,
          id: application.id
        }
      });
    } catch (error) {
      console.error('Master application submit error:', error.message);
      console.error('Error details:', JSON.stringify(error.errors || error.original || error, null, 2));
      res.status(500).json({ success: false, message: 'Failed to submit application: ' + (error.message || 'Unknown error') });
    }
  }
);

// Public: Confirm payment after Razorpay
router.post('/payment-confirm', async (req, res) => {
  try {
    const { application_id, razorpay_payment_id, razorpay_order_id, amount } = req.body;
    const app = await MasterApplication.findByPk(application_id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });

    app.payment_status = 'completed';
    app.status = 'paid';
    app.razorpay_payment_id = razorpay_payment_id || '';
    app.razorpay_order_id = razorpay_order_id || '';
    app.payment_amount = amount || 0;
    await app.save();

    // Also create a Payment record so it shows in dashboards
    try {
      const studentId = app.student_id || null;
      await Payment.create({
        student_id: studentId,
        application_id: null,
        amount: amount || 0,
        currency: 'INR',
        gateway: razorpay_payment_id === 'FREE' ? 'free' : 'razorpay',
        gateway_order_id: razorpay_order_id || '',
        gateway_payment_id: razorpay_payment_id || '',
        status: 'completed',
        paid_at: new Date(),
        description: `Application Fee - ${app.application_number}`,
      });
    } catch (payErr) {
      console.error('Payment record creation error (non-fatal):', payErr.message);
    }

    res.json({
      success: true,
      message: 'Payment confirmed!',
      data: { tracking_id: app.tracking_id, application_number: app.application_number }
    });
  } catch (error) {
    console.error('Payment confirm error:', error);
    res.status(500).json({ success: false, message: 'Payment confirmation failed.' });
  }
});

// Public: Track application by tracking ID
router.get('/track/:trackingId', async (req, res) => {
  try {
    const app = await MasterApplication.findOne({
      where: { tracking_id: req.params.trackingId },
      attributes: [
        'tracking_id', 'application_number', 'status', 'payment_status',
        'full_name', 'email', 'university_1', 'university_2', 'university_3',
        'course_preference', 'specialization', 'admission_mode',
        'createdAt', 'updatedAt'
      ]
    });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found. Please check your tracking ID.' });
    res.json({ success: true, data: app });
  } catch (error) {
    console.error('Track application error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Public: Get university names for dropdown
router.get('/universities-list', async (req, res) => {
  try {
    const universities = await University.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
    });
    res.json({ success: true, data: universities });
  } catch (error) {
    console.error('Get universities list error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Get all master applications
router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50, status, search } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (status && status !== 'all') where.status = status;
    if (search) {
      where[Op.or] = [
        { full_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { mobile_numbers: { [Op.like]: `%${search}%` } },
        { application_number: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await MasterApplication.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Get master applications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Get single application detail
router.get('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const app = await MasterApplication.findByPk(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, data: app });
  } catch (error) {
    console.error('Get master application error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Update status & notes
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const app = await MasterApplication.findByPk(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    const { status, admin_notes } = req.body;
    if (status) app.status = status;
    if (admin_notes !== undefined) app.admin_notes = admin_notes;
    await app.save();
    res.json({ success: true, message: 'Application updated.', data: app });
  } catch (error) {
    console.error('Update master application error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Delete application
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const app = await MasterApplication.findByPk(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    await app.destroy();
    res.json({ success: true, message: 'Application deleted.' });
  } catch (error) {
    console.error('Delete master application error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

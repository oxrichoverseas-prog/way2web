const { Student, Admin } = require('../models');
const { generateToken } = require('../middleware/auth');
const validator = require('validator');
const WhatsAppService = require('../services/whatsappService');

// Student Registration
exports.registerStudent = async (req, res) => {
  try {
    const { first_name, last_name, email, password, phone, city, state, country, interested_courses, referred_by_agent_id } = req.body;

    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    const existingStudent = await Student.findOne({ where: { email } });
    if (existingStudent) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const student = await Student.create({ first_name, last_name, email, password, phone, city, state, country, interested_courses, referred_by_agent_id });
    const token = generateToken({ id: student.id, role: 'student' });

    // WhatsApp notifications (non-blocking)
    if (phone) {
      WhatsAppService.sendWelcome(phone, `${first_name} ${last_name}`, email).catch(() => {});
      WhatsAppService.sendSignupDetails(phone, { first_name, last_name, email, phone, timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: { student, token }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// Student Login
exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const student = await Student.findOne({ where: { email } });
    if (!student) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!student.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const isValidPassword = await student.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    await student.update({ last_login: new Date() });
    const token = generateToken({ id: student.id, role: 'student' });

    res.json({
      success: true,
      message: 'Login successful.',
      data: { student, token }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// Admin Login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!admin.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const isValidPassword = await admin.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    await admin.update({ last_login: new Date() });
    const token = generateToken({ id: admin.id, role: admin.role });

    res.json({
      success: true,
      message: 'Login successful.',
      data: { admin, token }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// Get Current User Profile
exports.getProfile = async (req, res) => {
  try {
    res.json({ success: true, data: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Update Student Profile
exports.updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'first_name', 'last_name', 'phone', 'date_of_birth', 'gender',
      'nationality', 'country', 'state', 'city', 'address', 'passport_number',
      'academic_level', 'gpa', 'test_scores', 'interested_courses',
      'bank_name', 'bank_account_number', 'bank_ifsc', 'bank_full_name'
    ];

    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    await Student.update(updates, { where: { id: req.userId } });
    const student = await Student.findByPk(req.userId);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: student
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Change Password
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, message: 'Both passwords are required.' });
    }

    const student = await Student.findByPk(req.userId);
    const isValid = await student.comparePassword(current_password);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    await student.update({ password: new_password });

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

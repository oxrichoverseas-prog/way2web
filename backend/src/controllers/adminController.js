const { Student, Admin, University, Application, Payment, Lead, Notification, Message, Agent } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const NotificationService = require('../services/notificationService');

exports.getDashboardStats = async (req, res) => {
  try {
    const [students, universities, applications, payments, leads] = await Promise.all([
      Student.count(), University.count({ where: { is_active: true } }),
      Application.count(), Payment.sum('amount', { where: { status: 'completed' } }),
      Lead.count()
    ]);
    const recentApps = await Application.findAll({
      include: [{ model: Student, as: 'student', attributes: ['first_name', 'last_name', 'email'] }],
      order: [['created_at', 'DESC']], limit: 5
    });
    res.json({ success: true, data: { stats: { students, universities, applications, revenue: payments || 0, leads }, recentApplications: recentApps } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }
    const { count, rows } = await Student.findAndCountAll({
      where, order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit)
    });
    res.json({ success: true, data: { students: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { first_name, last_name, email, password, phone, country, bank_name, bank_account_number, bank_ifsc, bank_full_name } = req.body;
    if (!first_name || !last_name || !email || !password) return res.status(400).json({ success: false, message: 'Missing required fields.' });
    const existing = await Student.findOne({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: 'Email already exists.' });
    const student = await Student.create({ first_name, last_name, email, password, phone, country, bank_name, bank_account_number, bank_ifsc, bank_full_name });
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
    const updates = {};
    ['first_name', 'last_name', 'email', 'phone', 'country', 'bank_name', 'bank_account_number', 'bank_ifsc', 'bank_full_name'].forEach(f => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });
    if (req.body.is_active !== undefined) updates.is_active = (req.body.is_active === true || req.body.is_active === 'true');
    if (updates.email && updates.email !== student.email) {
       const existing = await Student.findOne({ where: { email: updates.email } });
       if (existing) return res.status(409).json({ success: false, message: 'Email already exists.' });
    }
    await student.update(updates);
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
     const student = await Student.findByPk(req.params.id);
     if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
     await student.destroy();
     res.json({ success: true, message: 'Student deleted successfully.' });
  } catch (error) {
     res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.resetStudentPassword = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
    const { password } = req.body;
    if (!password) return res.status(400).json({ success: false, message: 'Password is required.' });
    
    student.password = password;
    await student.save();
    res.json({ success: true, message: 'Password reset successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.getAdmins = async (req, res) => {
  try {
    const admins = await Admin.findAll({ order: [['created_at', 'DESC']] });
    res.json({ success: true, data: admins });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, role, phone, permissions } = req.body;
    const existing = await Admin.findOne({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: 'Email exists.' });
    
    let parsedPerms = {};
    if (permissions) {
      try { parsedPerms = typeof permissions === 'string' ? JSON.parse(permissions) : permissions; } catch(e){}
    }
    
    const admin = await Admin.create({ name, email, password, role, phone, permissions: parsedPerms });
    res.status(201).json({ success: true, data: admin });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.updateAdmin = async (req, res) => {
  try {
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Not found.' });
    const updates = {};
    ['name', 'email', 'role', 'phone', 'is_active'].forEach(f => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });
    
    if (req.body.permissions !== undefined) {
      let parsedPerms = req.body.permissions;
      if (typeof parsedPerms === 'string') {
        try { parsedPerms = JSON.parse(parsedPerms); } catch (e) {}
      }
      updates.permissions = parsedPerms;
    }
    
    await admin.update(updates);
    res.json({ success: true, data: admin });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.resetAdminPassword = async (req, res) => {
  try {
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found.' });
    const { password } = req.body;
    if (!password || password.length < 8) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    admin.password = password;
    await admin.save();
    res.json({ success: true, message: 'Password reset successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.sendNotification = async (req, res) => {
  try {
    const { user_type, user_id, title, message, type, is_broadcast } = req.body;
    
    if (is_broadcast) {
      const success = await NotificationService.broadcast(user_type, title, message, type || 'info');
      if (success) return res.status(201).json({ success: true, message: 'Broadcast notifications sent successfully.' });
      else return res.status(500).json({ success: false, message: 'Failed to send broadcast.' });
    }

    if (!user_id) return res.status(400).json({ success: false, message: 'User ID is required for individual notifications.' });

    const notification = await Notification.create({ user_type, user_id, title, message, type: type || 'info' });
    res.status(201).json({ success: true, data: notification, message: 'Notification sent successfully.' });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_type: req.userRole === 'student' ? 'student' : 'admin', user_id: req.userId },
      order: [['created_at', 'DESC']], limit: 50
    });
    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { receiver_type, receiver_id, subject, content } = req.body;
    const msg = await Message.create({
      sender_type: req.userRole === 'student' ? 'student' : 'admin',
      sender_id: req.userId, receiver_type, receiver_id, subject, content
    });
    res.status(201).json({ success: true, data: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.findAll({
      where: { [Op.or]: [{ sender_id: req.userId }, { receiver_id: req.userId }] },
      order: [['created_at', 'DESC']], limit: 100
    });
    res.json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

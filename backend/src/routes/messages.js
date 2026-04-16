const router = require('express').Router();
const { Message, Student, Admin } = require('../models');
const { authenticate, isAdmin } = require('../middleware/auth');
const { Op, fn, col, literal } = require('sequelize');
const { sequelize } = require('../config/database');

// ===== STUDENT ROUTES =====

// Student: Get my conversations (grouped by admin)
router.get('/student/conversations', authenticate, async (req, res) => {
  try {
    const studentId = req.userId;
    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: studentId, sender_type: 'student' },
          { receiver_id: studentId, receiver_type: 'student' },
        ]
      },
      order: [['created_at', 'DESC']],
    });

    // Group by admin partner
    const convMap = {};
    for (const m of messages) {
      const adminId = m.sender_type === 'admin' ? m.sender_id
        : m.receiver_type === 'admin' ? m.receiver_id : null;
      if (!adminId) continue;
      if (!convMap[adminId]) {
        convMap[adminId] = {
          admin_id: adminId,
          last_message: m.content,
          last_message_at: m.created_at,
          subject: m.subject || 'General',
          unread: 0,
        };
      }
      if (m.receiver_id === studentId && m.receiver_type === 'student' && !m.is_read) {
        convMap[adminId].unread++;
      }
    }

    // Fetch admin names
    const adminIds = Object.keys(convMap);
    const admins = adminIds.length > 0 ? await Admin.findAll({ where: { id: adminIds }, attributes: ['id', 'name', 'email', 'role'] }) : [];
    const adminMap = {};
    admins.forEach(a => adminMap[a.id] = a);

    const conversations = Object.values(convMap).map(c => ({
      ...c,
      admin_name: adminMap[c.admin_id]?.name || 'Admin',
      admin_role: adminMap[c.admin_id]?.role || 'admin',
    }));

    res.json({ success: true, data: conversations });
  } catch (error) {
    console.error('Get student conversations error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Student: Get messages with a specific admin (thread)
router.get('/student/thread/:adminId', authenticate, async (req, res) => {
  try {
    const studentId = req.userId;
    const adminId = req.params.adminId;

    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: studentId, sender_type: 'student', receiver_id: adminId, receiver_type: 'admin' },
          { sender_id: adminId, sender_type: 'admin', receiver_id: studentId, receiver_type: 'student' },
        ]
      },
      order: [['created_at', 'ASC']],
    });

    // Mark received messages as read
    await Message.update(
      { is_read: true, read_at: new Date() },
      { where: { receiver_id: studentId, receiver_type: 'student', sender_id: adminId, is_read: false } }
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Get student thread error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Student: Send message to admin
router.post('/student/send', authenticate, async (req, res) => {
  try {
    const studentId = req.userId;
    const { content, subject } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    // Find an admin to send to (use first super_admin, or any admin)
    let adminId = req.body.admin_id;
    if (!adminId) {
      const admin = await Admin.findOne({ where: { role: 'super_admin', is_active: true } });
      if (!admin) {
        const anyAdmin = await Admin.findOne({ where: { is_active: true } });
        if (!anyAdmin) return res.status(400).json({ success: false, message: 'No admin available.' });
        adminId = anyAdmin.id;
      } else {
        adminId = admin.id;
      }
    }

    const message = await Message.create({
      sender_type: 'student',
      sender_id: studentId,
      receiver_type: 'admin',
      receiver_id: adminId,
      subject: subject || 'General Inquiry',
      content: content.trim(),
    });

    res.status(201).json({ success: true, message: 'Message sent!', data: message });
  } catch (error) {
    console.error('Student send message error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== ADMIN ROUTES =====

// Admin: Get all conversations (grouped by student)
router.get('/admin/conversations', authenticate, isAdmin, async (req, res) => {
  try {
    const adminId = req.userId;
    // Get all messages where this admin is sender or receiver
    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: adminId, sender_type: 'admin' },
          { receiver_id: adminId, receiver_type: 'admin' },
          // Also show messages sent to any admin (for super_admin view)
          ...(req.user.role === 'super_admin' ? [{ receiver_type: 'admin' }] : []),
        ]
      },
      order: [['created_at', 'DESC']],
    });

    // Group by student partner
    const convMap = {};
    for (const m of messages) {
      const studentId = m.sender_type === 'student' ? m.sender_id
        : m.receiver_type === 'student' ? m.receiver_id : null;
      if (!studentId) continue;
      if (!convMap[studentId]) {
        convMap[studentId] = {
          student_id: studentId,
          last_message: m.content,
          last_message_at: m.created_at,
          subject: m.subject || 'General',
          unread: 0,
          total: 0,
        };
      }
      convMap[studentId].total++;
      if (m.receiver_type === 'admin' && !m.is_read) {
        convMap[studentId].unread++;
      }
    }

    // Fetch student names
    const studentIds = Object.keys(convMap);
    const students = studentIds.length > 0 ? await Student.findAll({ where: { id: studentIds }, attributes: ['id', 'first_name', 'last_name', 'email'] }) : [];
    const studentMap = {};
    students.forEach(s => studentMap[s.id] = s);

    const conversations = Object.values(convMap).map(c => ({
      ...c,
      student_name: studentMap[c.student_id] ? `${studentMap[c.student_id].first_name} ${studentMap[c.student_id].last_name}` : 'Unknown Student',
      student_email: studentMap[c.student_id]?.email || '',
    }));

    // Sort by last message time
    conversations.sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));

    res.json({ success: true, data: conversations });
  } catch (error) {
    console.error('Get admin conversations error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Get all students for new conversation
router.get('/admin/students', authenticate, isAdmin, async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: ['id', 'first_name', 'last_name', 'email'],
      order: [['first_name', 'ASC']],
    });
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Get thread with a specific student
router.get('/admin/thread/:studentId', authenticate, isAdmin, async (req, res) => {
  try {
    const adminId = req.userId;
    const studentId = req.params.studentId;

    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: adminId, sender_type: 'admin', receiver_id: studentId, receiver_type: 'student' },
          { sender_id: studentId, sender_type: 'student', receiver_id: adminId, receiver_type: 'admin' },
          // For super_admin: see all admin messages to this student
          ...(req.user.role === 'super_admin' ? [
            { sender_type: 'admin', receiver_id: studentId, receiver_type: 'student' },
            { sender_id: studentId, sender_type: 'student', receiver_type: 'admin' },
          ] : []),
        ]
      },
      order: [['created_at', 'ASC']],
    });

    // Mark received messages as read
    await Message.update(
      { is_read: true, read_at: new Date() },
      {
        where: {
          receiver_type: 'admin',
          sender_id: studentId,
          is_read: false,
          ...(req.user.role !== 'super_admin' ? { receiver_id: adminId } : {}),
        }
      }
    );

    // Get student info
    const student = await Student.findByPk(studentId, { attributes: ['id', 'first_name', 'last_name', 'email'] });

    res.json({ success: true, data: { messages, student } });
  } catch (error) {
    console.error('Get admin thread error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Send message to student
router.post('/admin/send', authenticate, isAdmin, async (req, res) => {
  try {
    const adminId = req.userId;
    const { student_id, content, subject } = req.body;

    if (!student_id || !content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Student ID and message content are required.' });
    }

    const message = await Message.create({
      sender_type: 'admin',
      sender_id: adminId,
      receiver_type: 'student',
      receiver_id: student_id,
      subject: subject || 'Admin Message',
      content: content.trim(),
    });

    res.status(201).json({ success: true, message: 'Message sent!', data: message });
  } catch (error) {
    console.error('Admin send message error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Admin: Get unread count
router.get('/admin/unread-count', authenticate, isAdmin, async (req, res) => {
  try {
    const adminId = req.userId;
    const count = await Message.count({
      where: {
        receiver_type: 'admin',
        is_read: false,
        ...(req.user.role !== 'super_admin' ? { receiver_id: adminId } : {}),
      }
    });
    res.json({ success: true, data: { count } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Student: Get unread count
router.get('/student/unread-count', authenticate, async (req, res) => {
  try {
    const count = await Message.count({
      where: { receiver_id: req.userId, receiver_type: 'student', is_read: false }
    });
    res.json({ success: true, data: { count } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

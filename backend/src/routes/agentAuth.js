const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Agent, Admin } = require('../models');
const { upload, setUploadDir } = require('../middleware/upload');
const NotificationService = require('../services/notificationService');
const WhatsAppService = require('../services/whatsappService');

// Agent Registration
router.post('/register', setUploadDir('agents'), upload.single('id_proof'), async (req, res) => {
  try {
    const { full_name, mobile_number, email, password, city, experience } = req.body;

    if (!full_name || !mobile_number || !email || !password || !city) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'ID Proof document is required.' });
    }

    // Check existing
    const existing = await Agent.findOne({ where: { mobile_number } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Mobile number already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const id_proof_url = `/uploads/agents/${req.file.filename}`;
    const ip_address = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const device_info = req.headers['user-agent'];

    const agent = await Agent.create({
      full_name,
      mobile_number,
      email,
      password: hashedPassword,
      city,
      experience,
      id_proof_url,
      ip_address,
      device_info,
      status: 'PENDING'
    });

    // Notify all admins about new agent registration
    try {
      const admins = await Admin.findAll({ where: { is_active: true }, attributes: ['id'] });
      for (const admin of admins) {
        await NotificationService.newAgentRegistered(admin.id, full_name);
      }
    } catch (e) { console.error('Admin notify error:', e.message); }

    // WhatsApp notification (non-blocking)
    WhatsAppService.sendAgentRegistered(mobile_number, full_name).catch(() => {});

    res.status(201).json({ success: true, message: 'Registration successful! Waiting for admin approval.' });
  } catch (error) {
    console.error('Agent register error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Agent Login
router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({ success: false, message: 'Mobile/Email and password required.' });
    }

    // Agent can login with email or mobile
    const agent = await Agent.findOne({
      where: login.includes('@') ? { email: login } : { mobile_number: login }
    });

    if (!agent) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isValid = await bcrypt.compare(password, agent.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (agent.status === 'REJECTED') {
      return res.status(403).json({ success: false, message: 'Your application was rejected.' });
    }
    if (agent.status === 'FROZEN') {
      return res.status(403).json({ success: false, message: 'Your account is frozen due to policy violations.' });
    }
    if (agent.status === 'PENDING') {
      return res.status(403).json({ success: false, message: 'Your account is pending admin approval.' });
    }

    const token = jwt.sign(
      { id: agent.id, role: 'agent' },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      agent: {
        id: agent.id,
        full_name: agent.full_name,
        email: agent.email,
        mobile_number: agent.mobile_number,
        wallet_balance: agent.wallet_balance
      }
    });

  } catch (error) {
    console.error('Agent login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;

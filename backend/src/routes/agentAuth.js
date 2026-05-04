const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Agent, Admin } = require('../models');
const { upload, setUploadDir } = require('../middleware/upload');
const NotificationService = require('../services/notificationService');
const WhatsAppService = require('../services/whatsappService');

// Agent Registration
router.post('/register', setUploadDir('agents'), upload.fields([{ name: 'id_proof', maxCount: 1 }, { name: 'business_proof', maxCount: 1 }]), async (req, res) => {
  try {
    const { full_name, mobile_number, email, password, city, experience } = req.body;

    if (!full_name || !mobile_number || !email || !password || !city) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    if (!req.files || !req.files['id_proof'] || !req.files['business_proof']) {
      return res.status(400).json({ success: false, message: 'Both ID Proof and Business Proof documents are required.' });
    }

    // Check existing mobile
    const existingMobile = await Agent.findOne({ where: { mobile_number } });
    if (existingMobile) {
      return res.status(400).json({ success: false, message: 'Mobile number already registered.' });
    }

    // Check existing email
    const existingEmail = await Agent.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'Email address already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const id_proof_url = `/uploads/agents/${req.files['id_proof'][0].filename}`;
    const business_proof_url = `/uploads/agents/${req.files['business_proof'][0].filename}`;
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
      business_proof_url,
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

const crypto = require('crypto');
const { Op } = require('sequelize');

// Agent Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { login } = req.body;
    if (!login) {
      return res.status(400).json({ success: false, message: 'Please enter your email or mobile number.' });
    }

    const agent = await Agent.findOne({
      where: login.includes('@') ? { email: login } : { mobile_number: login }
    });

    if (!agent) {
      // Don't reveal whether agent exists or not for security
      return res.json({ success: true, message: 'If an account exists with this email/mobile, you will receive a reset link via WhatsApp.' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    await agent.update({
      reset_token: resetToken,
      reset_token_expires: resetTokenExpires
    });

    // Send reset link via WhatsApp
    const baseUrl = process.env.FRONTEND_URL || 'https://way2vidyalaya.in';
    const resetLink = `${baseUrl}/agent/reset-password?token=${resetToken}`;

    try {
      const waConfig = await WhatsAppService.getConfig();
      if (waConfig && waConfig.is_active) {
        await WhatsAppService.sendMessage(
          agent.mobile_number,
          `🔐 *Password Reset Request*\n\nHi ${agent.full_name},\n\nYou requested a password reset for your Way2Vidyalaya Campus Advisor account.\n\n🔗 Reset Link:\n${resetLink}\n\n⏰ This link expires in 30 minutes.\n\nIf you didn't request this, please ignore this message.\n\n— Way2Vidyalaya Team`,
          waConfig
        );
      }
    } catch (e) {
      console.error('WhatsApp reset link error:', e.message);
    }

    // Notify admins
    try {
      const admins = await Admin.findAll({ where: { is_active: true }, attributes: ['id'] });
      for (const admin of admins) {
        await NotificationService.create(admin.id, {
          title: 'Agent Password Reset',
          message: `Agent ${agent.full_name} (${agent.email}) requested a password reset.`,
          type: 'info'
        });
      }
    } catch (e) { console.error('Admin notify error:', e.message); }

    res.json({ success: true, message: 'If an account exists with this email/mobile, you will receive a reset link via WhatsApp.' });
  } catch (error) {
    console.error('Agent forgot password error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Agent Reset Password (with token)
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const agent = await Agent.findOne({
      where: {
        reset_token: token,
        reset_token_expires: { [Op.gt]: new Date() }
      }
    });

    if (!agent) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token. Please request a new reset link.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await agent.update({
      password: hashedPassword,
      reset_token: null,
      reset_token_expires: null
    });

    // Confirm via WhatsApp
    try {
      const waConfig = await WhatsAppService.getConfig();
      if (waConfig && waConfig.is_active) {
        await WhatsAppService.sendMessage(
          agent.mobile_number,
          `✅ *Password Changed Successfully*\n\nHi ${agent.full_name},\n\nYour Way2Vidyalaya Campus Advisor password has been updated successfully.\n\nIf you didn't make this change, please contact support immediately.\n\n— Way2Vidyalaya Team`,
          waConfig
        );
      }
    } catch (e) { console.error('WhatsApp confirm error:', e.message); }

    res.json({ success: true, message: 'Password reset successfully! You can now login with your new password.' });
  } catch (error) {
    console.error('Agent reset password error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;

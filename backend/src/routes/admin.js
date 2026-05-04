const router = require('express').Router();
const admin = require('../controllers/adminController');
const { authenticate, isAdmin, isSuperAdmin } = require('../middleware/auth');
const { Setting } = require('../models');
const { upload, setUploadDir } = require('../middleware/upload');

router.get('/dashboard', authenticate, isAdmin, admin.getDashboardStats);
router.get('/students', authenticate, isAdmin, admin.getStudents);
router.post('/students', authenticate, isAdmin, admin.createStudent);
router.put('/students/:id/reset-password', authenticate, isAdmin, admin.resetStudentPassword);
router.put('/students/:id', authenticate, isAdmin, admin.updateStudent);
router.delete('/students/:id', authenticate, isAdmin, admin.deleteStudent);
router.get('/admins', authenticate, isSuperAdmin, admin.getAdmins);
router.post('/admins', authenticate, isSuperAdmin, admin.createAdmin);
router.put('/admins/:id/reset-password', authenticate, isSuperAdmin, admin.resetAdminPassword);
router.put('/admins/:id', authenticate, isSuperAdmin, admin.updateAdmin);
router.post('/notifications', authenticate, isAdmin, admin.sendNotification);
router.get('/notifications', authenticate, admin.getNotifications);
router.post('/messages', authenticate, admin.sendMessage);
router.get('/messages', authenticate, admin.getMessages);

// Settings API
router.get('/settings', authenticate, isAdmin, async (req, res) => {
  try {
    const { category } = req.query;
    const where = category ? { category } : {};
    const settings = await Setting.findAll({ where, order: [['category', 'ASC'], ['key', 'ASC']] });
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.put('/settings', authenticate, isAdmin, async (req, res) => {
  try {
    const { settings, category } = req.body; 
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ success: false, message: 'Settings object required.' });
    }
    for (const [key, value] of Object.entries(settings)) {
      const cat = category || (key.startsWith('razorpay') || key.startsWith('stripe') ? 'payments' : 'general');
      await Setting.upsert({ key, value: String(value), category: cat });
    }
    res.json({ success: true, message: 'Settings updated successfully.' });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Logo upload
router.post('/settings/logo', authenticate, isAdmin, setUploadDir('branding'), upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });
    const logoUrl = `/uploads/branding/${req.file.filename}`;
    await Setting.upsert({ key: 'site_logo', value: logoUrl, category: 'site_content' });
    res.json({ success: true, data: { logo_url: logoUrl }, message: 'Logo uploaded successfully.' });
  } catch (error) {
    console.error('Logo upload error:', error);
    res.status(500).json({ success: false, message: 'Failed to upload logo.' });
  }
});

// Slider upload
router.post('/settings/sliders', authenticate, isAdmin, setUploadDir('branding'), upload.array('sliders', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ success: false, message: 'No files uploaded.' });
    const sliderUrls = req.files.map(file => `/uploads/branding/${file.filename}`);
    
    // Get existing sliders
    const existing = await Setting.findOne({ where: { key: 'hero_sliders' } });
    let currentUrls = [];
    if (existing && existing.value) {
        try { currentUrls = JSON.parse(existing.value); } catch(e){}
    }
    const updatedUrls = [...currentUrls, ...sliderUrls];

    await Setting.upsert({ key: 'hero_sliders', value: JSON.stringify(updatedUrls), category: 'site_content' });
    res.json({ success: true, data: { sliders: updatedUrls }, message: 'Sliders uploaded successfully.' });
  } catch (error) {
    console.error('Slider upload error:', error);
    res.status(500).json({ success: false, message: 'Failed to upload sliders.' });
  }
});

// Delete slider
router.delete('/settings/sliders', authenticate, isAdmin, async (req, res) => {
  try {
    const { url } = req.body;
    const existing = await Setting.findOne({ where: { key: 'hero_sliders' } });
    if (!existing) return res.json({ success: true });
    
    let currentUrls = [];
    try { currentUrls = JSON.parse(existing.value); } catch(e){}
    
    const updatedUrls = currentUrls.filter(u => u !== url);
    await Setting.upsert({ key: 'hero_sliders', value: JSON.stringify(updatedUrls), category: 'site_content' });
    res.json({ success: true, message: 'Slider removed.' });
  } catch (error) {
    console.error('Slider delete error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete slider.' });
  }
});


// Public: site content settings (no auth required)
router.get('/settings/public', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: { category: 'site_content' },
      order: [['key', 'ASC']],
    });
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ success: true, data: result });
  } catch (error) {
    res.json({ success: true, data: {} });
  }
});

// ===== AGENT MANAGEMENT =====
const { Agent, WalletTransaction, MasterApplication } = require('../models');
const { Op } = require('sequelize');
const NotificationService = require('../services/notificationService');
const WhatsAppService = require('../services/whatsappService');
const bcrypt = require('bcryptjs');

// Create agent (admin manually)
router.post('/agents', authenticate, isAdmin, async (req, res) => {
  try {
    const { full_name, mobile_number, email, password, city, experience, status, level } = req.body;
    if (!full_name || !mobile_number || !email || !password || !city) {
      return res.status(400).json({ success: false, message: 'Full name, mobile, email, password, and city are required.' });
    }

    // Check duplicate
    const existing = await Agent.findOne({ where: { [Op.or]: [{ mobile_number }, { email }] } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Agent with this mobile or email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const agent = await Agent.create({
      full_name,
      mobile_number,
      email,
      password: hashedPassword,
      city,
      experience: experience || '',
      id_proof_url: '',
      business_proof_url: '',
      status: status || 'APPROVED',
      level: level || 1,
      wallet_balance: 0,
      bank_name: req.body.bank_name || '',
      bank_account_number: req.body.bank_account_number || '',
      bank_ifsc: req.body.bank_ifsc || '',
      bank_full_name: req.body.bank_full_name || '',
    });

    res.status(201).json({ success: true, data: agent, message: 'Agent created successfully.' });
  } catch (error) {
    console.error('Create agent error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update agent details
router.put('/agents/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });

    const { full_name, mobile_number, email, city, experience, password, level } = req.body;
    if (full_name) agent.full_name = full_name;
    if (mobile_number) agent.mobile_number = mobile_number;
    if (email) agent.email = email;
    if (city) agent.city = city;
    if (experience !== undefined) agent.experience = experience;
    if (level !== undefined) agent.level = level;
    if (req.body.bank_name !== undefined) agent.bank_name = req.body.bank_name;
    if (req.body.bank_account_number !== undefined) agent.bank_account_number = req.body.bank_account_number;
    if (req.body.bank_ifsc !== undefined) agent.bank_ifsc = req.body.bank_ifsc;
    if (req.body.bank_full_name !== undefined) agent.bank_full_name = req.body.bank_full_name;
    if (password) agent.password = await bcrypt.hash(password, 12);

    await agent.save();
    res.json({ success: true, message: 'Agent updated successfully.' });
  } catch (error) {
    console.error('Update agent error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Delete agent
router.delete('/agents/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });
    await agent.destroy();
    res.json({ success: true, message: 'Agent deleted.' });
  } catch (error) {
    console.error('Delete agent error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// List all agents
router.get('/agents', authenticate, isAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const where = {};
    if (status) where.status = status;
    const offset = (page - 1) * limit;

    const { count, rows } = await Agent.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, data: rows, pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) } });
  } catch (error) {
    console.error('Get agents error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get single agent details
router.get('/agents/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });

    const totalReferrals = await MasterApplication.count({ where: { referred_by_agent_id: agent.id } });
    const confirmedAdmissions = await MasterApplication.count({ where: { referred_by_agent_id: agent.id, status: 'admission_confirmed' } });
    const transactions = await WalletTransaction.findAll({ where: { agent_id: agent.id }, order: [['createdAt', 'DESC']], limit: 20 });

    res.json({ success: true, data: { agent, stats: { totalReferrals, confirmedAdmissions }, transactions } });
  } catch (error) {
    console.error('Get agent error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update agent status (Approve / Reject / Freeze)
router.put('/agents/:id/status', authenticate, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'REJECTED', 'FROZEN', 'PENDING'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }
    const agent = await Agent.findByPk(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });

    agent.status = status;
    await agent.save();

    // Send notification to agent
    if (status === 'APPROVED') {
      await NotificationService.agentApproved(agent.id, agent.full_name);
      WhatsAppService.sendAgentApproved(agent.mobile_number, agent.full_name).catch(() => {});
    }
    else if (status === 'REJECTED') await NotificationService.agentRejected(agent.id, agent.full_name);
    else if (status === 'FROZEN') await NotificationService.agentFrozen(agent.id, agent.full_name);

    res.json({ success: true, message: `Agent ${status.toLowerCase()} successfully.` });
  } catch (error) {
    console.error('Update agent status error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Credit commission to agent wallet (admin manually triggers after admission confirmed)
router.post('/agents/:id/commission', authenticate, isAdmin, async (req, res) => {
  try {
    const { amount, application_id, description } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ success: false, message: 'Valid amount required.' });

    const agent = await Agent.findByPk(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });

    const transaction = await WalletTransaction.create({
      agent_id: agent.id,
      amount: parseFloat(amount),
      type: 'CREDIT',
      status: 'APPROVED',
      reference_type: 'APPLICATION',
      reference_id: application_id || null,
      description: description || `Commission credited by admin`
    });

    // Update wallet balance
    agent.wallet_balance = parseFloat(agent.wallet_balance || 0) + parseFloat(amount);
    await agent.save();

    // Notify agent
    await NotificationService.commissionCredited(agent.id, amount, description);
    WhatsAppService.sendCommissionCredited(agent.mobile_number, agent.full_name, amount).catch(() => {});

    res.json({ success: true, data: transaction, message: `₹${amount} credited to agent wallet.` });
  } catch (error) {
    console.error('Commission credit error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Deduct from agent wallet (fraud penalty)
router.post('/agents/:id/deduct', authenticate, isAdmin, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ success: false, message: 'Valid amount required.' });

    const agent = await Agent.findByPk(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });

    const transaction = await WalletTransaction.create({
      agent_id: agent.id,
      amount: parseFloat(amount),
      type: 'PENALTY',
      status: 'APPROVED',
      description: reason || `Penalty deducted by admin`
    });

    agent.wallet_balance = Math.max(0, parseFloat(agent.wallet_balance || 0) - parseFloat(amount));
    await agent.save();

    // Notify agent
    await NotificationService.penaltyDeducted(agent.id, amount, reason);

    res.json({ success: true, data: transaction, message: `₹${amount} deducted from agent wallet.` });
  } catch (error) {
    console.error('Wallet deduct error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get all withdrawal requests
router.get('/withdrawals', authenticate, isAdmin, async (req, res) => {
  try {
    const { status = 'PENDING', page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;
    const { count, rows } = await WalletTransaction.findAndCountAll({
      where: { type: 'WITHDRAWAL', status },
      include: [{ model: Agent, as: 'agent', attributes: ['id', 'full_name', 'email', 'mobile_number', 'wallet_balance'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: rows, pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) } });
  } catch (error) {
    console.error('Get withdrawals error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Process withdrawal (Approve / Reject)
router.put('/withdrawals/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be APPROVED or REJECTED.' });
    }
    const txn = await WalletTransaction.findByPk(req.params.id);
    if (!txn || txn.type !== 'WITHDRAWAL') return res.status(404).json({ success: false, message: 'Withdrawal not found.' });
    if (txn.status !== 'PENDING') return res.status(400).json({ success: false, message: 'Already processed.' });

    txn.status = status;
    await txn.save();

    if (status === 'APPROVED') {
      const agent = await Agent.findByPk(txn.agent_id);
      agent.wallet_balance = Math.max(0, parseFloat(agent.wallet_balance || 0) - parseFloat(txn.amount));
      await agent.save();
      await NotificationService.withdrawalApproved(txn.agent_id, txn.amount);
      WhatsAppService.sendWithdrawalApproved(agent.mobile_number, agent.full_name, txn.amount).catch(() => {});
    } else {
      await NotificationService.withdrawalRejected(txn.agent_id, txn.amount);
    }

    res.json({ success: true, message: `Withdrawal ${status.toLowerCase()}.` });
  } catch (error) {
    console.error('Process withdrawal error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Agent reports/analytics
router.get('/agent-reports', authenticate, isAdmin, async (req, res) => {
  try {
    const totalAgents = await Agent.count();
    const approvedAgents = await Agent.count({ where: { status: 'APPROVED' } });
    const pendingAgents = await Agent.count({ where: { status: 'PENDING' } });
    const totalReferrals = await MasterApplication.count({ where: { referred_by_agent_id: { [Op.not]: null } } });
    const confirmedAdmissions = await MasterApplication.count({ where: { referred_by_agent_id: { [Op.not]: null }, status: 'admission_confirmed' } });

    // Top agents
    const agents = await Agent.findAll({
      attributes: ['id', 'full_name', 'email', 'wallet_balance'],
      where: { status: 'APPROVED' },
      order: [['wallet_balance', 'DESC']],
      limit: 10
    });

    const topAgents = [];
    for (const a of agents) {
      const refs = await MasterApplication.count({ where: { referred_by_agent_id: a.id } });
      topAgents.push({ ...a.toJSON(), totalReferrals: refs });
    }

    res.json({
      success: true,
      data: { totalAgents, approvedAgents, pendingAgents, totalReferrals, confirmedAdmissions, topAgents }
    });
  } catch (error) {
    console.error('Agent reports error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

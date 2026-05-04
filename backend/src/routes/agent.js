const router = require('express').Router();
const { authenticate, isAgent } = require('../middleware/auth');
const { Agent, University, Course, MasterApplication, WalletTransaction, Student, Admin, Notification } = require('../models');
const { Op } = require('sequelize');
const { upload, setUploadDir } = require('../middleware/upload');
const NotificationService = require('../services/notificationService');
const WhatsAppService = require('../services/whatsappService');

// ===== AGENT PROFILE =====
router.get('/profile', authenticate, isAgent, async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.userId);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });
    
    const totalReferrals = await MasterApplication.count({ where: { referred_by_agent_id: agent.id } });
    const confirmedAdmissions = await MasterApplication.count({ where: { referred_by_agent_id: agent.id, status: 'admission_confirmed' } });
    const pendingApplications = await MasterApplication.count({ 
      where: { referred_by_agent_id: agent.id, status: { [Op.notIn]: ['rejected', 'admission_confirmed'] } }
    });

    // Calculate pending earnings (applications approved but not yet admission_confirmed)
    const approvedApps = await MasterApplication.findAll({
      where: { referred_by_agent_id: agent.id, status: 'approved' },
      attributes: ['university_1']
    });

    res.json({
      success: true,
      data: {
        agent: {
          id: agent.id,
          full_name: agent.full_name,
          email: agent.email,
          mobile_number: agent.mobile_number,
          city: agent.city,
          status: agent.status,
          level: agent.level,
          wallet_balance: parseFloat(agent.wallet_balance || 0),
          bank_name: agent.bank_name,
          bank_account_number: agent.bank_account_number,
          bank_ifsc: agent.bank_ifsc,
          bank_full_name: agent.bank_full_name,
          createdAt: agent.createdAt,
        },
        stats: {
          totalReferrals,
          confirmedAdmissions,
          pendingApplications,
        }
      }
    });
  } catch (error) {
    console.error('Agent profile error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== UPDATE PROFILE (including bank details) =====
router.put('/profile', authenticate, isAgent, async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.userId);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found.' });

    const { full_name, city, experience, bank_name, bank_account_number, bank_ifsc, bank_full_name } = req.body;

    if (full_name) agent.full_name = full_name;
    if (city) agent.city = city;
    if (experience !== undefined) agent.experience = experience;
    
    // Bank details
    if (bank_name !== undefined) agent.bank_name = bank_name;
    if (bank_account_number !== undefined) agent.bank_account_number = bank_account_number;
    if (bank_ifsc !== undefined) agent.bank_ifsc = bank_ifsc;
    if (bank_full_name !== undefined) agent.bank_full_name = bank_full_name;

    await agent.save();
    res.json({ success: true, message: 'Profile updated successfully!', data: agent });
  } catch (error) {
    console.error('Agent profile update error:', error);
    res.status(500).json({ success: false, message: 'Server error updating profile.' });
  }
});

// ===== UNIVERSITIES WITH COMMISSION =====
router.get('/universities', authenticate, isAgent, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;
    const where = { is_active: true };
    if (search) where.name = { [Op.like]: `%${search}%` };

    const { count, rows } = await University.findAndCountAll({
      where,
      include: [{ model: Course, as: 'courses', attributes: ['id', 'name', 'duration', 'tuition_fee', 'tuition_fee_currency'] }],
      attributes: ['id', 'name', 'city', 'country', 'state', 'logo', 'commission_amount', 'commission_level_1', 'commission_level_2', 'commission_level_3', 'tuition_fee_min', 'tuition_fee_max', 'tuition_fee_currency'],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['name', 'ASC']],
      distinct: true
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Agent universities fetch error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching universities.' });
  }
});

// ===== SUBMIT REFERRAL (Student Application) =====
router.post('/referrals', authenticate, isAgent, setUploadDir('agent-referrals'), upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'tenth_marksheet', maxCount: 1 },
  { name: 'twelfth_marksheet', maxCount: 1 },
  { name: 'id_proof', maxCount: 1 },
]), async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.userId);
    if (!agent || agent.status !== 'APPROVED') {
      return res.status(403).json({ success: false, message: 'Agent not approved.' });
    }

    const data = req.body;

    // Fraud check: duplicate student by mobile + course
    const existingApp = await MasterApplication.findOne({
      where: { 
        mobile_numbers: data.mobile_numbers,
        course_preference: data.course_preference,
        status: { [Op.notIn]: ['rejected'] }
      }
    });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'A student with this mobile and course already has an active application.' });
    }

    // Build file paths
    const filePaths = {};
    if (req.files?.photo?.[0]) filePaths.photo_path = `/uploads/agent-referrals/${req.files.photo[0].filename}`;
    if (req.files?.tenth_marksheet?.[0]) filePaths.tenth_marksheet_path = `/uploads/agent-referrals/${req.files.tenth_marksheet[0].filename}`;
    if (req.files?.twelfth_marksheet?.[0]) filePaths.twelfth_marksheet_path = `/uploads/agent-referrals/${req.files.twelfth_marksheet[0].filename}`;
    if (req.files?.id_proof?.[0]) filePaths.id_proof_path = `/uploads/agent-referrals/${req.files.id_proof[0].filename}`;

    const application = await MasterApplication.create({
      ...data,
      ...filePaths,
      referred_by_agent_id: agent.id,
      status: 'submitted',
      payment_status: 'pending',
    });

    // Notify agent
    await NotificationService.referralSubmitted(agent.id, data.full_name, application.application_number);

    // Notify admins
    try {
      const admins = await Admin.findAll({ where: { is_active: true }, attributes: ['id'] });
      for (const admin of admins) {
        await NotificationService.create('admin', admin.id, '📥 New Agent Referral',
          `Agent ${agent.full_name} submitted a referral for ${data.full_name}.`, 'referral',
          { application_number: application.application_number });
      }
    } catch (e) { console.error('Admin notify error:', e.message); }

    // WhatsApp notification (non-blocking)
    WhatsAppService.sendAgentReferralSubmitted(agent.mobile_number, {
      agent_name: agent.full_name,
      student_name: data.full_name,
      app_number: application.application_number
    }).catch(() => {});

    res.status(201).json({ success: true, data: application, message: 'Referral submitted successfully!' });
  } catch (error) {
    console.error('Agent referral error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit referral.' });
  }
});

// ===== GET ALL REFERRALS =====
router.get('/referrals', authenticate, isAgent, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;
    const where = { referred_by_agent_id: req.userId };
    if (status) where.status = status;

    const { count, rows } = await MasterApplication.findAndCountAll({
      where,
      attributes: ['id', 'application_number', 'full_name', 'email', 'mobile_numbers', 'course_preference', 'university_1', 'status', 'payment_status', 'tracking_id', 'createdAt'],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Agent referrals error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== WALLET TRANSACTIONS =====
router.get('/wallet/transactions', authenticate, isAgent, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await WalletTransaction.findAndCountAll({
      where: { agent_id: req.userId },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    // Also get summary
    const agent = await Agent.findByPk(req.userId);
    const totalEarned = await WalletTransaction.sum('amount', { where: { agent_id: req.userId, type: 'CREDIT', status: 'APPROVED' } }) || 0;
    const totalWithdrawn = await WalletTransaction.sum('amount', { where: { agent_id: req.userId, type: 'WITHDRAWAL', status: 'APPROVED' } }) || 0;
    const pendingWithdrawals = await WalletTransaction.sum('amount', { where: { agent_id: req.userId, type: 'WITHDRAWAL', status: 'PENDING' } }) || 0;
    const pendingEarnings = await WalletTransaction.sum('amount', { where: { agent_id: req.userId, type: 'CREDIT', status: 'PENDING' } }) || 0;

    res.json({
      success: true,
      data: {
        transactions: rows,
        summary: {
          wallet_balance: parseFloat(agent.wallet_balance || 0),
          totalEarned,
          totalWithdrawn,
          pendingWithdrawals,
          pendingEarnings,
          withdrawable: parseFloat(agent.wallet_balance || 0) - pendingWithdrawals
        }
      },
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Wallet transactions error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== REQUEST WITHDRAWAL =====
router.post('/wallet/withdraw', authenticate, isAgent, async (req, res) => {
  try {
    const { amount, bank_details } = req.body;
    const minWithdrawal = 1000;

    if (!amount || amount < minWithdrawal) {
      return res.status(400).json({ success: false, message: `Minimum withdrawal amount is ₹${minWithdrawal}.` });
    }

    const agent = await Agent.findByPk(req.userId);
    const pendingWithdrawals = await WalletTransaction.sum('amount', { 
      where: { agent_id: req.userId, type: 'WITHDRAWAL', status: 'PENDING' } 
    }) || 0;
    const availableBalance = parseFloat(agent.wallet_balance || 0) - pendingWithdrawals;

    if (amount > availableBalance) {
      return res.status(400).json({ success: false, message: 'Insufficient wallet balance.' });
    }

    const transaction = await WalletTransaction.create({
      agent_id: req.userId,
      amount: parseFloat(amount),
      type: 'WITHDRAWAL',
      status: 'PENDING',
      description: `Withdrawal request. Bank: ${bank_details || 'Not provided'}`
    });

    // Notify agent
    await NotificationService.withdrawalRequested(req.userId, amount);

    // Notify admins
    try {
      const admins = await Admin.findAll({ where: { is_active: true }, attributes: ['id'] });
      for (const admin of admins) {
        await NotificationService.newWithdrawalRequest(admin.id, agent.full_name, amount);
      }
    } catch (e) { console.error('Admin notify error:', e.message); }

    res.json({ success: true, data: transaction, message: 'Withdrawal request submitted. Admin will process within 3-7 days.' });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== AGENT NOTIFICATIONS =====
router.get('/notifications', authenticate, isAgent, async (req, res) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Notification.findAndCountAll({
      where: { user_type: 'agent', user_id: req.userId },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    const unreadCount = await Notification.count({
      where: { user_type: 'agent', user_id: req.userId, is_read: false }
    });

    res.json({
      success: true,
      data: { notifications: rows, unreadCount },
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Agent notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticate, isAgent, async (req, res) => {
  try {
    await Notification.update(
      { is_read: true, read_at: new Date() },
      { where: { id: req.params.id, user_type: 'agent', user_id: req.userId } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Mark all notifications as read
router.put('/notifications/read-all', authenticate, isAgent, async (req, res) => {
  try {
    await Notification.update(
      { is_read: true, read_at: new Date() },
      { where: { user_type: 'agent', user_id: req.userId, is_read: false } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

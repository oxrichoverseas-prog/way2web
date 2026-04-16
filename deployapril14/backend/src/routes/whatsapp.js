/**
 * WhatsApp Admin Routes
 * Manage Meta API config, alert toggles, logs, test messages
 */
const router = require('express').Router();
const { authenticate, isAdmin } = require('../middleware/auth');
const WhatsAppService = require('../services/whatsappService');

// ===== GET CONFIG =====
router.get('/config', authenticate, isAdmin, async (req, res) => {
  try {
    const { WhatsAppConfig } = require('../models');
    let config = await WhatsAppConfig.findOne();
    if (!config) {
      config = await WhatsAppConfig.create({ is_active: false });
    }
    // Mask the access token for security
    const data = config.toJSON();
    if (data.access_token) {
      data.access_token_masked = data.access_token.substring(0, 10) + '...' + data.access_token.slice(-6);
    }
    res.json({ success: true, data });
  } catch (error) {
    console.error('Get WhatsApp config error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== SAVE CONFIG =====
router.put('/config', authenticate, isAdmin, async (req, res) => {
  try {
    const { WhatsAppConfig } = require('../models');
    const { phone_number_id, access_token, business_account_id, verify_token, api_version, is_active, admin_phone, default_country_code } = req.body;

    let config = await WhatsAppConfig.findOne();
    if (!config) {
      config = await WhatsAppConfig.create({});
    }

    if (phone_number_id !== undefined) config.phone_number_id = (phone_number_id || '').trim();
    if (access_token !== undefined && access_token !== '') config.access_token = (access_token || '').trim();
    if (business_account_id !== undefined) config.business_account_id = business_account_id;
    if (verify_token !== undefined) config.verify_token = verify_token;
    if (api_version !== undefined) config.api_version = api_version;
    if (is_active !== undefined) config.is_active = is_active;
    if (admin_phone !== undefined) config.admin_phone = admin_phone;
    if (default_country_code !== undefined) config.default_country_code = default_country_code;

    await config.save();

    res.json({ success: true, message: 'WhatsApp configuration saved.', data: config });
  } catch (error) {
    console.error('Save WhatsApp config error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== TEST CONNECTION =====
router.post('/test', authenticate, isAdmin, async (req, res) => {
  try {
    const { phone } = req.body;
    const { WhatsAppConfig } = require('../models');
    const config = await WhatsAppConfig.findOne();

    if (!config || !config.phone_number_id || !config.access_token) {
      return res.status(400).json({ success: false, message: 'WhatsApp API not configured. Please add your Phone Number ID and Access Token first.' });
    }

    const targetPhone = phone || config.admin_phone;
    if (!targetPhone) {
      return res.status(400).json({ success: false, message: 'Please provide a phone number or set admin phone in config.' });
    }

    const testMessage = `✅ Way2Vidyalaya WhatsApp Connected!\n\nThis is a test message from your Way2Vidyalaya admin panel.\n📅 ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}\n\nYour WhatsApp alerts are working correctly! 🎉`;

    console.log('[WhatsApp Test] Sending to:', WhatsAppService.formatPhone(targetPhone, config.default_country_code));
    console.log('[WhatsApp Test] Using Phone Number ID:', config.phone_number_id);
    console.log('[WhatsApp Test] Token length:', config.access_token?.length, 'First 10 chars:', config.access_token?.substring(0, 10));
    const result = await WhatsAppService.sendMessage(targetPhone, testMessage, config);
    console.log('[WhatsApp Test] Result:', JSON.stringify(result));

    if (result.success) {
      // Log success
      const { WhatsAppLog } = require('../models');
      await WhatsAppLog.create({
        alert_key: 'test_message',
        phone_number: WhatsAppService.formatPhone(targetPhone, config.default_country_code) || targetPhone,
        message: testMessage,
        status: 'sent',
        wa_message_id: result.messageId,
        metadata: { target: 'test' },
      });
      res.json({ success: true, message: `✅ Test message sent successfully to ${targetPhone}!`, data: result });
    } else {
      // Log failure too
      const { WhatsAppLog } = require('../models');
      await WhatsAppLog.create({
        alert_key: 'test_message',
        phone_number: WhatsAppService.formatPhone(targetPhone, config.default_country_code) || targetPhone,
        message: testMessage,
        status: 'failed',
        error_message: result.error,
        metadata: { target: 'test' },
      });
      res.status(400).json({ success: false, message: `Failed to send: ${result.error}` });
    }
  } catch (error) {
    console.error('Test WhatsApp error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== GET ALL ALERTS (with toggles) =====
router.get('/alerts', authenticate, isAdmin, async (req, res) => {
  try {
    const { WhatsAppAlert } = require('../models');
    const alerts = await WhatsAppAlert.findAll({ order: [['category', 'ASC'], ['alert_key', 'ASC']] });

    // If empty, seed defaults first
    if (alerts.length === 0) {
      await WhatsAppService.seedDefaultAlerts();
      const seeded = await WhatsAppAlert.findAll({ order: [['category', 'ASC'], ['alert_key', 'ASC']] });
      return res.json({ success: true, data: seeded });
    }

    res.json({ success: true, data: alerts });
  } catch (error) {
    console.error('Get WhatsApp alerts error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== UPDATE ALERT TOGGLE =====
router.put('/alerts/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { WhatsAppAlert } = require('../models');
    const alert = await WhatsAppAlert.findByPk(req.params.id);
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.' });

    const { is_enabled, send_to_user, send_to_admin, message_template } = req.body;
    if (is_enabled !== undefined) alert.is_enabled = is_enabled;
    if (send_to_user !== undefined) alert.send_to_user = send_to_user;
    if (send_to_admin !== undefined) alert.send_to_admin = send_to_admin;
    if (message_template !== undefined) alert.message_template = message_template;

    await alert.save();
    res.json({ success: true, message: 'Alert updated.', data: alert });
  } catch (error) {
    console.error('Update WhatsApp alert error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== BULK TOGGLE =====
router.put('/alerts-bulk', authenticate, isAdmin, async (req, res) => {
  try {
    const { WhatsAppAlert } = require('../models');
    const { action } = req.body; // 'enable_all' | 'disable_all'
    if (!['enable_all', 'disable_all'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action.' });
    }
    await WhatsAppAlert.update({ is_enabled: action === 'enable_all' }, { where: {} });
    res.json({ success: true, message: `All alerts ${action === 'enable_all' ? 'enabled' : 'disabled'}.` });
  } catch (error) {
    console.error('Bulk toggle error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== GET LOGS =====
router.get('/logs', authenticate, isAdmin, async (req, res) => {
  try {
    const { WhatsAppLog } = require('../models');
    const { page = 1, limit = 50, status, alert_key } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    if (status) where.status = status;
    if (alert_key) where.alert_key = alert_key;

    const { count, rows } = await WhatsAppLog.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, data: rows, pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) } });
  } catch (error) {
    console.error('Get WhatsApp logs error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ===== SEED DEFAULTS =====
router.post('/seed-alerts', authenticate, isAdmin, async (req, res) => {
  try {
    await WhatsAppService.seedDefaultAlerts();
    res.json({ success: true, message: 'Default alerts seeded.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

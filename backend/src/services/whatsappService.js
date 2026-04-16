/**
 * WhatsApp Service
 * Sends messages via Meta Cloud API (WhatsApp Business Platform)
 * Handles template-based messaging with toggle support per alert type.
 */
const fetch = require('node-fetch');

class WhatsAppService {
  /**
   * Get active config from database
   */
  static async getConfig() {
    try {
      const { WhatsAppConfig } = require('../models');
      const config = await WhatsAppConfig.findOne();
      return config;
    } catch (e) {
      console.error('[WhatsApp] Config fetch error:', e.message);
      return null;
    }
  }

  /**
   * Check if a specific alert is enabled
   */
  static async isAlertEnabled(alertKey) {
    try {
      const { WhatsAppConfig, WhatsAppAlert } = require('../models');
      const config = await WhatsAppConfig.findOne();
      if (!config || !config.is_active) return { enabled: false };

      const alert = await WhatsAppAlert.findOne({ where: { alert_key: alertKey } });
      if (!alert || !alert.is_enabled) return { enabled: false };

      return { enabled: true, config, alert };
    } catch (e) {
      console.error('[WhatsApp] Alert check error:', e.message);
      return { enabled: false };
    }
  }

  /**
   * Format phone number with country code
   */
  static formatPhone(phone, countryCode = '91') {
    if (!phone) return null;
    // Remove spaces, dashes, plus
    let cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
    // If starts with 0, remove it
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    // If doesn't start with country code, prepend it
    if (cleaned.length === 10) cleaned = countryCode + cleaned;
    // Ensure only digits
    cleaned = cleaned.replace(/\D/g, '');
    return cleaned.length >= 10 ? cleaned : null;
  }

  /**
   * Replace {{placeholders}} in message template
   */
  static renderTemplate(template, variables = {}) {
    if (!template) return '';
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || '');
  }

  /**
   * Send a text message via Meta Cloud API
   */
  static async sendMessage(phone, message, config) {
    try {
      if (!config || !config.phone_number_id || !config.access_token) {
        console.warn('[WhatsApp] Invalid config, skipping message');
        return { success: false, error: 'Invalid WhatsApp configuration' };
      }

      const formattedPhone = this.formatPhone(phone, config.default_country_code || '91');
      if (!formattedPhone) {
        console.warn('[WhatsApp] Invalid phone number:', phone);
        return { success: false, error: 'Invalid phone number' };
      }

      const apiVersion = config.api_version || 'v21.0';
      const url = `https://graph.facebook.com/${apiVersion}/${config.phone_number_id}/messages`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: formattedPhone,
          type: 'text',
          text: { preview_url: false, body: message },
        }),
      });

      const result = await response.json();

      if (result.messages && result.messages[0]) {
        console.log('[WhatsApp] Message sent! ID:', result.messages[0].id);
        return { success: true, messageId: result.messages[0].id };
      } else {
        const errorMsg = result.error?.message || JSON.stringify(result);
        const errorCode = result.error?.code;
        const errorSubcode = result.error?.error_subcode;
        
        // Detect token expiry specifically
        let friendlyError = errorMsg;
        if (errorCode === 190 && errorSubcode === 463) {
          friendlyError = 'Access token has EXPIRED. Please generate a new token from Meta Developer Console (or create a permanent System User token from business.facebook.com → Business Settings → System Users).';
        } else if (errorCode === 190) {
          friendlyError = 'Invalid access token. Please check your token or generate a new one.';
        } else if (errorCode === 100 && errorMsg.includes('not valid')) {
          friendlyError = 'Phone number not valid for messaging. In Development mode, add the recipient to your test phone numbers in Meta Dashboard.';
        }
        
        console.error('[WhatsApp] Send error:', errorMsg, '| Code:', errorCode, '| Subcode:', errorSubcode);
        return { success: false, error: friendlyError, rawError: errorMsg, code: errorCode };
      }
    } catch (error) {
      console.error('[WhatsApp] Send exception:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Core method: Send an alert
   * Checks if enabled, renders template, sends to user and/or admin, logs everything
   */
  static async sendAlert(alertKey, phone, variables = {}) {
    try {
      const { enabled, config, alert } = await this.isAlertEnabled(alertKey);
      if (!enabled) return { sent: false, reason: 'Alert disabled or config inactive' };

      const { WhatsAppLog } = require('../models');

      // Build message from template or default
      const message = alert.message_template
        ? this.renderTemplate(alert.message_template, variables)
        : `[Way2Vidyalaya] ${alert.label}: ${JSON.stringify(variables)}`;

      const results = [];

      // Send to user
      if (alert.send_to_user && phone) {
        const userResult = await this.sendMessage(phone, message, config);
        // Log
        await WhatsAppLog.create({
          alert_key: alertKey,
          phone_number: this.formatPhone(phone, config.default_country_code) || phone,
          message,
          status: userResult.success ? 'sent' : 'failed',
          wa_message_id: userResult.messageId || null,
          error_message: userResult.error || null,
          metadata: { target: 'user', variables },
        });
        results.push({ target: 'user', ...userResult });
      }

      // Send to admin
      if (alert.send_to_admin && config.admin_phone) {
        const adminMessage = `[ADMIN ALERT] ${alert.label}\n\n${message}`;
        const adminResult = await this.sendMessage(config.admin_phone, adminMessage, config);
        await WhatsAppLog.create({
          alert_key: alertKey,
          phone_number: config.admin_phone,
          message: adminMessage,
          status: adminResult.success ? 'sent' : 'failed',
          wa_message_id: adminResult.messageId || null,
          error_message: adminResult.error || null,
          metadata: { target: 'admin', variables },
        });
        results.push({ target: 'admin', ...adminResult });
      }

      return { sent: true, results };
    } catch (error) {
      console.error('[WhatsApp] sendAlert error:', error.message);
      return { sent: false, reason: error.message };
    }
  }

  // ========================
  //  CONVENIENCE METHODS
  // ========================

  /** Student signup OTP */
  static async sendOTP(phone, otp, studentName = '') {
    return this.sendAlert('student_signup_otp', phone, { otp, name: studentName, phone });
  }

  /** Student signup welcome */
  static async sendWelcome(phone, studentName, email) {
    return this.sendAlert('student_welcome', phone, { name: studentName, email, phone });
  }

  /** Student signup details to admin */
  static async sendSignupDetails(phone, data) {
    return this.sendAlert('student_signup_details', phone, { 
      name: `${data.first_name} ${data.last_name}`, 
      email: data.email, 
      phone: data.phone,
      ...data 
    });
  }

  /** Application form submitted */
  static async sendApplicationSubmitted(phone, data) {
    return this.sendAlert('application_submitted', phone, {
      name: data.full_name || data.name,
      app_number: data.application_number,
      university: data.university,
      course: data.course,
      phone,
      ...data
    });
  }

  /** Application status update */
  static async sendApplicationStatusUpdate(phone, data) {
    return this.sendAlert('application_status_update', phone, {
      name: data.full_name || data.name,
      app_number: data.application_number,
      status: data.status,
      phone,
    });
  }

  /** Master application form submitted */
  static async sendMasterApplicationSubmitted(phone, data) {
    return this.sendAlert('master_application_submitted', phone, {
      name: data.full_name,
      app_number: data.application_number,
      phone,
      university: data.university_1 || '',
      course: data.course_preference || '',
    });
  }

  /** Agent registered */
  static async sendAgentRegistered(phone, agentName) {
    return this.sendAlert('agent_registered', phone, { name: agentName, phone });
  }

  /** Agent approved */
  static async sendAgentApproved(phone, agentName) {
    return this.sendAlert('agent_approved', phone, { name: agentName, phone });
  }

  /** Agent referral submitted */
  static async sendAgentReferralSubmitted(phone, data) {
    return this.sendAlert('agent_referral_submitted', phone, {
      agent_name: data.agent_name,
      student_name: data.student_name,
      app_number: data.app_number,
      phone,
    });
  }

  /** Commission credited */
  static async sendCommissionCredited(phone, agentName, amount) {
    return this.sendAlert('agent_commission_credited', phone, { name: agentName, amount: `₹${Number(amount).toLocaleString()}`, phone });
  }

  /** Withdrawal approved */
  static async sendWithdrawalApproved(phone, agentName, amount) {
    return this.sendAlert('agent_withdrawal_approved', phone, { name: agentName, amount: `₹${Number(amount).toLocaleString()}`, phone });
  }

  /** Payment received */
  static async sendPaymentReceived(phone, data) {
    return this.sendAlert('payment_received', phone, {
      name: data.name,
      amount: data.amount,
      order_id: data.order_id,
      phone,
    });
  }

  /** Consultation booked */
  static async sendConsultationBooked(phone, data) {
    return this.sendAlert('consultation_booked', phone, {
      name: data.name,
      date: data.date,
      time: data.time,
      phone,
    });
  }

  /** Custom admin alert */
  static async sendAdminAlert(message) {
    try {
      const config = await this.getConfig();
      if (!config || !config.is_active || !config.admin_phone) return { sent: false };
      const result = await this.sendMessage(config.admin_phone, message, config);
      const { WhatsAppLog } = require('../models');
      await WhatsAppLog.create({
        alert_key: 'admin_custom',
        phone_number: config.admin_phone,
        message,
        status: result.success ? 'sent' : 'failed',
        wa_message_id: result.messageId || null,
        error_message: result.error || null,
        metadata: { target: 'admin' },
      });
      return { sent: result.success };
    } catch (e) {
      console.error('[WhatsApp] Admin alert error:', e.message);
      return { sent: false };
    }
  }

  /**
   * Seed default alert templates into the database
   */
  static async seedDefaultAlerts() {
    try {
      const { WhatsAppAlert } = require('../models');
      const defaults = [
        // Auth
        { alert_key: 'student_signup_otp', category: 'auth', label: 'Student Signup OTP', description: 'Send OTP code during student registration', send_to_user: true, send_to_admin: false, message_template: '🔐 Way2Vidyalaya Verification\n\nHi {{name}},\nYour OTP is: *{{otp}}*\n\nThis code expires in 10 minutes.\nDo not share this code with anyone.' },
        { alert_key: 'student_welcome', category: 'auth', label: 'Student Welcome Message', description: 'Welcome message after successful signup', send_to_user: true, send_to_admin: false, message_template: '🎓 Welcome to Way2Vidyalaya!\n\nHi *{{name}}*,\nYour account has been created successfully.\n📧 Email: {{email}}\n\nStart exploring colleges and courses now!\n🌐 https://way2vidyalaya.com' },
        { alert_key: 'student_signup_details', category: 'auth', label: 'New Signup Alert (Admin)', description: 'Notify admin when a new student signs up', send_to_user: false, send_to_admin: true, message_template: '👤 New Student Signup\n\n📛 Name: {{name}}\n📧 Email: {{email}}\n📱 Phone: {{phone}}\n📅 Time: {{timestamp}}' },

        // Applications
        { alert_key: 'application_submitted', category: 'application', label: 'Application Submitted', description: 'Sent when a student submits an application', send_to_user: true, send_to_admin: true, message_template: '📋 Application Submitted!\n\nHi *{{name}}*,\nYour application has been submitted successfully.\n\n📝 App #: {{app_number}}\n🏛️ University: {{university}}\n📚 Course: {{course}}\n\nWe will review it shortly.' },
        { alert_key: 'application_status_update', category: 'application', label: 'Application Status Update', description: 'Sent when application status changes', send_to_user: true, send_to_admin: false, message_template: '📋 Application Update\n\nHi *{{name}}*,\nYour application {{app_number}} status has been updated to: *{{status}}*\n\nLogin to check details.' },
        { alert_key: 'master_application_submitted', category: 'application', label: 'Master Application Submitted', description: 'Sent when master application form is filled', send_to_user: true, send_to_admin: true, message_template: '📝 Application Received!\n\nHi *{{name}}*,\nYour application ({{app_number}}) has been received.\n🏛️ University: {{university}}\n📚 Course: {{course}}\n\nOur team will contact you shortly.' },

        // Agent
        { alert_key: 'agent_registered', category: 'agent', label: 'Agent Registration', description: 'Sent when a new campus advisor registers', send_to_user: true, send_to_admin: true, message_template: '🤝 Campus Advisor Registration\n\nHi *{{name}}*,\nYour registration has been received!\nOur admin will review and approve your account within 24-48 hours.\n\nThank you for joining Way2Vidyalaya!' },
        { alert_key: 'agent_approved', category: 'agent', label: 'Agent Approved', description: 'Sent when admin approves an agent', send_to_user: true, send_to_admin: false, message_template: '✅ Account Approved!\n\nCongratulations *{{name}}*!\nYour Campus Advisor account is now active.\n\nYou can start referring students and earning commissions.\n🌐 Login: https://way2vidyalaya.com/agent/login' },
        { alert_key: 'agent_referral_submitted', category: 'agent', label: 'Agent Referral Submitted', description: 'Sent when agent submits a student referral', send_to_user: true, send_to_admin: true, message_template: '📋 Referral Submitted!\n\nHi *{{agent_name}}*,\nYour referral for *{{student_name}}* ({{app_number}}) has been submitted.\n\nYou will earn commission once admission is confirmed.' },
        { alert_key: 'agent_commission_credited', category: 'agent', label: 'Commission Credited', description: 'Sent when commission is credited to agent wallet', send_to_user: true, send_to_admin: false, message_template: '💰 Commission Credited!\n\nHi *{{name}}*,\n{{amount}} has been credited to your wallet.\n\nLogin to your dashboard to view details.' },
        { alert_key: 'agent_withdrawal_approved', category: 'agent', label: 'Withdrawal Approved', description: 'Sent when a withdrawal request is approved', send_to_user: true, send_to_admin: false, message_template: '✅ Withdrawal Approved\n\nHi *{{name}}*,\nYour withdrawal of {{amount}} has been approved.\nAmount will be transferred within 3-7 business days.' },

        // Payments
        { alert_key: 'payment_received', category: 'payment', label: 'Payment Received', description: 'Sent when a payment is completed', send_to_user: true, send_to_admin: true, message_template: '💳 Payment Received!\n\nHi *{{name}}*,\nPayment of {{amount}} received.\nOrder ID: {{order_id}}\n\nThank you!' },

        // Consultations
        { alert_key: 'consultation_booked', category: 'consultation', label: 'Consultation Booked', description: 'Sent when a consultation is booked', send_to_user: true, send_to_admin: true, message_template: '📞 Consultation Booked!\n\nHi *{{name}}*,\nYour consultation has been scheduled.\n📅 Date: {{date}}\n⏰ Time: {{time}}\n\nOur counselor will reach out to you.' },
      ];

      for (const d of defaults) {
        const existing = await WhatsAppAlert.findOne({ where: { alert_key: d.alert_key } });
        if (!existing) {
          await WhatsAppAlert.create({ ...d, is_enabled: true });
        }
      }
      console.log('[WhatsApp] Default alerts seeded.');
    } catch (error) {
      console.error('[WhatsApp] Seed error:', error.message);
    }
  }
}

module.exports = WhatsAppService;

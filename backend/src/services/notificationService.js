/**
 * Notification Service
 * Centralized utility for creating notifications for agents, students, and admins.
 */
const { Notification, Student, Agent } = require('../models');
const { Op } = require('sequelize');

const NotificationService = {
  /**
   * Broadcast a notification to multiple users
   * @param {string} userType - 'student' | 'agent' | 'all'
   * @param {string} title 
   * @param {string} message 
   * @param {string} type 
   * @param {object} data 
   */
  async broadcast(userType, title, message, type = 'info', data = {}) {
    try {
      let users = [];
      
      if (userType === 'student' || userType === 'all') {
        const students = await Student.findAll({ attributes: ['id'] });
        users = [...users, ...students.map(s => ({ user_type: 'student', user_id: s.id, title, message, type, data }))];
      }
      
      if (userType === 'agent' || userType === 'all') {
        const agents = await Agent.findAll({ attributes: ['id'] });
        users = [...users, ...agents.map(a => ({ user_type: 'agent', user_id: a.id, title, message, type, data }))];
      }
      
      if (users.length === 0) return true;
      
      // Batch bulk create to avoid memory issues if there are thousands of users
      const batchSize = 500;
      for (let i = 0; i < users.length; i += batchSize) {
        const batch = users.slice(i, i + batchSize);
        await Notification.bulkCreate(batch);
      }
      
      return true;
    } catch (error) {
      console.error('Notification broadcast error:', error.message);
      return false;
    }
  },

  /**
   * Create a notification
   * @param {string} userType - 'student' | 'admin' | 'agent'
   * @param {string} userId - UUID of the user
   * @param {string} title - Notification title
   * @param {string} message - Notification message
   * @param {string} type - 'info' | 'success' | 'warning' | 'error' | 'payment' | 'application' | 'wallet' | 'referral' | 'withdrawal'
   * @param {object} data - Additional JSON data
   */
  async create(userType, userId, title, message, type = 'info', data = {}) {
    try {
      return await Notification.create({ user_type: userType, user_id: userId, title, message, type, data });
    } catch (error) {
      console.error('Notification create error:', error.message);
      return null;
    }
  },

  // ===== AGENT NOTIFICATIONS =====

  async agentApproved(agentId, agentName) {
    return this.create('agent', agentId, '✅ Account Approved!',
      `Congratulations ${agentName}! Your agent account has been approved. You can now start referring students and earn commissions.`,
      'success');
  },

  async agentRejected(agentId, agentName) {
    return this.create('agent', agentId, '❌ Account Rejected',
      `Hi ${agentName}, your agent registration has been rejected. Please contact support for more information.`,
      'error');
  },

  async agentFrozen(agentId, agentName) {
    return this.create('agent', agentId, '🔒 Account Frozen',
      `Hi ${agentName}, your account has been temporarily frozen due to policy review. Contact admin for details.`,
      'warning');
  },

  async referralSubmitted(agentId, studentName, appNumber) {
    return this.create('agent', agentId, '📥 Referral Submitted',
      `Your referral for ${studentName} (${appNumber}) has been submitted successfully and is under review.`,
      'referral', { application_number: appNumber });
  },

  async referralStatusUpdate(agentId, studentName, appNumber, newStatus) {
    const statusMessages = {
      under_review: `Application for ${studentName} (${appNumber}) is now under review.`,
      approved: `Great news! Application for ${studentName} (${appNumber}) has been approved.`,
      rejected: `Application for ${studentName} (${appNumber}) has been rejected.`,
      admission_confirmed: `🎉 Admission confirmed for ${studentName} (${appNumber})! Commission will be credited shortly.`,
    };
    const msg = statusMessages[newStatus] || `Application status for ${studentName} updated to: ${newStatus}`;
    const type = newStatus === 'rejected' ? 'warning' : newStatus === 'admission_confirmed' ? 'success' : 'referral';
    return this.create('agent', agentId, `📋 Application Update: ${newStatus.replace(/_/g, ' ')}`, msg, type, { application_number: appNumber, status: newStatus });
  },

  async commissionCredited(agentId, amount, description) {
    return this.create('agent', agentId, '💰 Commission Credited!',
      `₹${Number(amount).toLocaleString()} has been credited to your wallet. ${description || ''}`,
      'wallet', { amount });
  },

  async penaltyDeducted(agentId, amount, reason) {
    return this.create('agent', agentId, '⚠️ Wallet Deduction',
      `₹${Number(amount).toLocaleString()} has been deducted from your wallet. Reason: ${reason || 'Policy violation'}`,
      'wallet', { amount, reason });
  },

  async withdrawalRequested(agentId, amount) {
    return this.create('agent', agentId, '💸 Withdrawal Requested',
      `Your withdrawal request of ₹${Number(amount).toLocaleString()} has been submitted. Processing time: 3-7 business days.`,
      'withdrawal', { amount });
  },

  async withdrawalApproved(agentId, amount) {
    return this.create('agent', agentId, '✅ Withdrawal Approved',
      `Your withdrawal of ₹${Number(amount).toLocaleString()} has been approved and is being processed.`,
      'withdrawal', { amount });
  },

  async withdrawalRejected(agentId, amount) {
    return this.create('agent', agentId, '❌ Withdrawal Rejected',
      `Your withdrawal request of ₹${Number(amount).toLocaleString()} has been rejected. The amount remains in your wallet.`,
      'withdrawal', { amount });
  },

  // ===== ADMIN NOTIFICATIONS =====

  async newAgentRegistered(adminId, agentName) {
    return this.create('admin', adminId, '🤝 New Agent Registration',
      `${agentName} has registered as a new agent and is pending your approval.`,
      'info', { agentName });
  },

  async newWithdrawalRequest(adminId, agentName, amount) {
    return this.create('admin', adminId, '💸 New Withdrawal Request',
      `${agentName} has requested a withdrawal of ₹${Number(amount).toLocaleString()}.`,
      'withdrawal', { agentName, amount });
  },
};

module.exports = NotificationService;

const { Lead, Admin } = require('../models');
const { Op } = require('sequelize');

exports.getLeads = async (req, res) => {
  try {
    const { page = 1, limit = 20, stage, source, assigned_to, search } = req.query;
    const where = {};
    if (stage) where.stage = stage;
    if (source) where.source = source;
    if (assigned_to) where.assigned_to = assigned_to;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } }
      ];
    }
    const { count, rows } = await Lead.findAndCountAll({
      where,
      include: [{ model: Admin, as: 'assignedAdmin', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });
    res.json({ success: true, data: { leads: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) } } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.createLead = async (req, res) => {
  try {
    const { name, email, phone, country, source, notes, interested_in, assigned_to } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name is required.' });
    const lead = await Lead.create({
      name, email, phone, country, source: source || 'manual', notes,
      interested_in: interested_in || {}, assigned_to,
      activities: [{ type: 'created', description: 'Lead created', date: new Date(), by: req.userId }]
    });
    res.status(201).json({ success: true, message: 'Lead created.', data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    const updates = {};
    ['name', 'email', 'phone', 'country', 'source', 'stage', 'assigned_to', 'interested_in', 'notes', 'tags'].forEach(f => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });
    if (req.body.stage && req.body.stage !== lead.stage) {
      const activities = [...(lead.activities || [])];
      activities.push({ type: 'stage_change', description: `Stage: ${lead.stage} → ${req.body.stage}`, date: new Date(), by: req.userId });
      updates.activities = activities;
    }
    await lead.update(updates);
    res.json({ success: true, message: 'Lead updated.', data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.addLeadNote = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    const activities = [...(lead.activities || [])];
    activities.push({ type: 'note', description: req.body.note, date: new Date(), by: req.userId });
    await lead.update({ activities, last_contacted: new Date() });
    res.json({ success: true, message: 'Note added.', data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.assignLead = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    await lead.update({ assigned_to: req.body.assigned_to });
    res.json({ success: true, message: 'Lead assigned.', data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    await lead.destroy();
    res.json({ success: true, message: 'Lead deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.getLeadStats = async (req, res) => {
  try {
    const stages = ['new_lead', 'contacted', 'interested', 'application_started', 'application_submitted', 'offer_received', 'enrolled', 'lost'];
    const stats = {};
    for (const s of stages) stats[s] = await Lead.count({ where: { stage: s } });
    const total = await Lead.count();
    res.json({ success: true, data: { total, stages: stats } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

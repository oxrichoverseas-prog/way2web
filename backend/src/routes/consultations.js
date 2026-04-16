const router = require('express').Router();
const ConsultationBooking = require('../models/ConsultationBooking');
const { Lead } = require('../models');
const { authenticate, isAdmin } = require('../middleware/auth');

// PUBLIC: Submit a consultation booking
router.post('/book', async (req, res) => {
  try {
    const { full_name, email, phone, preferred_date, preferred_time, topic } = req.body;

    if (!full_name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Full name, email, and phone are required.' });
    }

    const booking = await ConsultationBooking.create({
      full_name, email, phone, preferred_date, preferred_time, topic,
      status: 'pending',
    });

    // Auto-create CRM Lead (or update existing)
    try {
      const { Op } = require('sequelize');
      const existingLead = await Lead.findOne({
        where: {
          [Op.or]: [
            ...(email ? [{ email }] : []),
            ...(phone ? [{ phone }] : [])
          ]
        }
      });

      if (existingLead) {
        // Add activity note to existing lead
        const activities = [...(existingLead.activities || [])];
        activities.push({
          type: 'consultation_booking',
          description: `New consultation booking: ${topic || 'General enquiry'} (Date: ${preferred_date || 'Not specified'}, Time: ${preferred_time || 'Not specified'})`,
          date: new Date(),
          by: 'system'
        });
        await existingLead.update({ activities, last_contacted: new Date() });
      } else {
        // Create new lead
        await Lead.create({
          name: full_name,
          email: email || null,
          phone: phone || null,
          source: 'website',
          stage: 'new_lead',
          priority: 'high',
          interested_in: {},
          activities: [{
            type: 'consultation_booking',
            description: `Auto-created from consultation booking. Topic: ${topic || 'General enquiry'}. Preferred: ${preferred_date || 'N/A'} at ${preferred_time || 'N/A'}`,
            date: new Date(),
            by: 'system'
          }]
        });
      }
    } catch (leadErr) {
      console.error('Auto CRM lead creation error:', leadErr);
      // Don't fail the booking if lead creation fails
    }

    res.status(201).json({
      success: true,
      message: 'Consultation booking submitted successfully! We will contact you soon.',
      data: booking,
    });
  } catch (error) {
    console.error('Consultation booking error:', error);
    res.status(500).json({ success: false, message: 'Server error while submitting booking.' });
  }
});

// ADMIN: Get all consultation bookings
router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const bookings = await ConsultationBooking.findAll({ order: [['created_at', 'DESC']] });
    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Get consultations error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ADMIN: Update consultation booking status/notes
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { status, admin_notes } = req.body;
    const booking = await ConsultationBooking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (status) booking.status = status;
    if (admin_notes !== undefined) booking.admin_notes = admin_notes;
    await booking.save();

    res.json({ success: true, message: 'Booking updated.', data: booking });
  } catch (error) {
    console.error('Update consultation error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ADMIN: Delete consultation booking
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const booking = await ConsultationBooking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    await booking.destroy();
    res.json({ success: true, message: 'Booking deleted.' });
  } catch (error) {
    console.error('Delete consultation error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

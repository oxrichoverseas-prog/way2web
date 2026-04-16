const router = require('express').Router();
const Coupon = require('../models/Coupon');
const { authenticate, isAdmin } = require('../middleware/auth');
const { Op } = require('sequelize');

// PUBLIC: Validate & apply coupon
router.post('/validate', async (req, res) => {
  try {
    const { code, order_amount } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required.' });

    const coupon = await Coupon.findOne({ where: { code: code.toUpperCase() } });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code.' });
    if (!coupon.is_active) return res.status(400).json({ success: false, message: 'This coupon is no longer active.' });

    const now = new Date();
    if (coupon.valid_from && new Date(coupon.valid_from) > now)
      return res.status(400).json({ success: false, message: 'This coupon is not yet active.' });
    if (coupon.valid_until && new Date(coupon.valid_until) < now)
      return res.status(400).json({ success: false, message: 'This coupon has expired.' });
    if (coupon.usage_limit > 0 && coupon.used_count >= coupon.usage_limit)
      return res.status(400).json({ success: false, message: 'This coupon has reached its usage limit.' });
    if (order_amount && coupon.min_order_amount > 0 && order_amount < coupon.min_order_amount)
      return res.status(400).json({ success: false, message: `Minimum order amount is $${coupon.min_order_amount}.` });

    // Calculate discount
    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = ((order_amount || 0) * coupon.discount_value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) discount = coupon.max_discount;
    } else {
      discount = coupon.discount_value;
    }
    discount = Math.min(discount, order_amount || 0);

    res.json({
      success: true,
      data: {
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        discount_amount: Math.round(discount * 100) / 100,
        max_discount: coupon.max_discount,
        final_amount: Math.round(((order_amount || 0) - discount) * 100) / 100,
      },
      message: `Coupon applied! You save $${Math.round(discount * 100) / 100}.`,
    });
  } catch (error) {
    console.error('Coupon validate error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUBLIC: Apply coupon (increment used count)
router.post('/apply', async (req, res) => {
  try {
    const { code } = req.body;
    const coupon = await Coupon.findOne({ where: { code: code.toUpperCase() } });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon.' });
    coupon.used_count += 1;
    await coupon.save();
    res.json({ success: true, message: 'Coupon usage recorded.' });
  } catch (error) {
    console.error('Coupon apply error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ADMIN: Get all coupons
router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const coupons = await Coupon.findAll({ order: [['created_at', 'DESC']] });
    res.json({ success: true, data: coupons });
  } catch (error) {
    console.error('Get coupons error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ADMIN: Create coupon
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const { code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, per_user_limit, valid_from, valid_until, is_active, applicable_to, university_ids } = req.body;
    if (!code || !discount_value) return res.status(400).json({ success: false, message: 'Code and discount value are required.' });

    const exists = await Coupon.findOne({ where: { code: code.toUpperCase() } });
    if (exists) return res.status(400).json({ success: false, message: 'Coupon code already exists.' });

    const coupon = await Coupon.create({
      code: code.toUpperCase(), description, discount_type: discount_type || 'percentage',
      discount_value, min_order_amount: min_order_amount || 0, max_discount: max_discount || null,
      usage_limit: usage_limit || 0, per_user_limit: per_user_limit || 1,
      valid_from: valid_from || null, valid_until: valid_until || null,
      is_active: is_active !== undefined ? is_active : true,
      applicable_to: applicable_to || 'all', university_ids: university_ids || null,
    });
    res.status(201).json({ success: true, data: coupon, message: 'Coupon created successfully.' });
  } catch (error) {
    console.error('Create coupon error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ADMIN: Update coupon
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });
    const fields = ['code', 'description', 'discount_type', 'discount_value', 'min_order_amount', 'max_discount', 'usage_limit', 'per_user_limit', 'valid_from', 'valid_until', 'is_active', 'applicable_to', 'university_ids'];
    fields.forEach(f => { if (req.body[f] !== undefined) coupon[f] = f === 'code' ? req.body[f].toUpperCase() : req.body[f]; });
    await coupon.save();
    res.json({ success: true, data: coupon, message: 'Coupon updated.' });
  } catch (error) {
    console.error('Update coupon error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ADMIN: Delete coupon
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });
    await coupon.destroy();
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (error) {
    console.error('Delete coupon error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

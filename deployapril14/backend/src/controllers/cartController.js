const { CartItem, University, Course } = require('../models');

// Get cart items
exports.getCart = async (req, res) => {
  try {
    const items = await CartItem.findAll({
      where: { student_id: req.userId },
      include: [
        { model: University, as: 'university', attributes: ['id', 'name', 'country', 'logo', 'application_fee', 'application_fee_currency'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'level', 'tuition_fee'] }
      ],
      order: [['created_at', 'DESC']]
    });

    const total = items.reduce((sum, item) => sum + parseFloat(item.application_fee || 0), 0);

    res.json({
      success: true,
      data: { items, total, currency: 'USD', count: items.length }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Add to cart
exports.addToCart = async (req, res) => {
  try {
    const { university_id, course_id } = req.body;

    if (!university_id) {
      return res.status(400).json({ success: false, message: 'University ID is required.' });
    }

    const university = await University.findByPk(university_id);
    if (!university) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    // Check if already in cart
    const existing = await CartItem.findOne({
      where: { student_id: req.userId, university_id, course_id: course_id || null }
    });

    if (existing) {
      return res.status(409).json({ success: false, message: 'University already in cart.' });
    }

    const item = await CartItem.create({
      student_id: req.userId,
      university_id,
      course_id: course_id || null,
      application_fee: university.application_fee,
      fee_currency: university.application_fee_currency
    });

    const fullItem = await CartItem.findByPk(item.id, {
      include: [
        { model: University, as: 'university' },
        { model: Course, as: 'course' }
      ]
    });

    res.status(201).json({ success: true, message: 'Added to cart.', data: fullItem });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Remove from cart
exports.removeFromCart = async (req, res) => {
  try {
    const item = await CartItem.findOne({
      where: { id: req.params.id, student_id: req.userId }
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }

    await item.destroy();
    res.json({ success: true, message: 'Removed from cart.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Clear cart
exports.clearCart = async (req, res) => {
  try {
    await CartItem.destroy({ where: { student_id: req.userId } });
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

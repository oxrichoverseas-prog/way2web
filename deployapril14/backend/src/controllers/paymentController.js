const { Payment, Application, Setting } = require('../models');
const config = require('../config');
const crypto = require('crypto');

// Helper: Get Razorpay instance (checks Settings DB first, then .env config)
async function getRazorpayInstance() {
  let keyId = config.razorpay.keyId;
  let keySecret = config.razorpay.keySecret;

  // Try to get from Settings table (admin-configured)
  if (!keyId || !keySecret) {
    try {
      const [keyIdSetting, keySecretSetting] = await Promise.all([
        Setting.findOne({ where: { key: 'razorpay_key_id' } }),
        Setting.findOne({ where: { key: 'razorpay_key_secret' } }),
      ]);
      if (keyIdSetting?.value) keyId = keyIdSetting.value;
      if (keySecretSetting?.value) keySecret = keySecretSetting.value;
    } catch {}
  }

  if (!keyId || !keySecret) return { instance: null, keyId: null, keySecret: null };

  try {
    const Razorpay = require('razorpay');
    const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
    return { instance, keyId, keySecret };
  } catch {
    return { instance: null, keyId: null, keySecret: null };
  }
}

// Helper: Validate coupon and calculate discount server-side
async function calculateCouponDiscount(couponCode, orderAmount) {
  if (!couponCode) return { discount: 0, coupon: null };

  try {
    const Coupon = require('../models/Coupon');
    const coupon = await Coupon.findOne({ where: { code: couponCode.toUpperCase() } });
    if (!coupon || !coupon.is_active) return { discount: 0, coupon: null };

    const now = new Date();
    if (coupon.valid_from && new Date(coupon.valid_from) > now) return { discount: 0, coupon: null };
    if (coupon.valid_until && new Date(coupon.valid_until) < now) return { discount: 0, coupon: null };
    if (coupon.usage_limit > 0 && coupon.used_count >= coupon.usage_limit) return { discount: 0, coupon: null };
    if (orderAmount && coupon.min_order_amount > 0 && orderAmount < coupon.min_order_amount) return { discount: 0, coupon: null };

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (orderAmount * coupon.discount_value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) discount = coupon.max_discount;
    } else {
      discount = coupon.discount_value;
    }
    discount = Math.min(discount, orderAmount);
    discount = Math.round(discount * 100) / 100;

    return { discount, coupon };
  } catch {
    return { discount: 0, coupon: null };
  }
}

// Create Razorpay order (with coupon support)
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', application_id, description, coupon_code } = req.body;

    const { instance: razorpay, keyId, keySecret } = await getRazorpayInstance();
    if (!razorpay) {
      return res.status(500).json({ success: false, message: 'Razorpay not configured. Please set up keys in Admin → Settings → Payment Gateways.' });
    }

    // Server-side coupon validation
    const { discount, coupon } = await calculateCouponDiscount(coupon_code, amount);
    const finalAmount = Math.max(0, Math.round((amount - discount) * 100) / 100);

    if (finalAmount <= 0) {
      // Free order after coupon — mark as completed directly
      const payment = await Payment.create({
        student_id: req.userId,
        application_id,
        amount: 0,
        currency,
        gateway: 'coupon',
        gateway_order_id: `FREE_${Date.now()}`,
        status: 'completed',
        paid_at: new Date(),
        description: `${description || 'Application fee'} (100% coupon: ${coupon_code})`,
      });

      return res.json({
        success: true,
        data: {
          free_order: true,
          payment_id: payment.id,
          original_amount: amount,
          discount_amount: discount,
          final_amount: 0,
          coupon_code: coupon_code,
        }
      });
    }

    const options = {
      amount: Math.round(finalAmount * 100), // Convert to paise
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        application_id,
        student_id: req.userId,
        coupon_code: coupon_code || '',
        original_amount: amount,
        discount: discount,
      }
    };

    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      student_id: req.userId,
      application_id,
      amount: finalAmount,
      currency,
      gateway: 'razorpay',
      gateway_order_id: order.id,
      status: 'created',
      description: coupon_code
        ? `${description || 'Application fee'} (Coupon: ${coupon_code}, Discount: ${discount})`
        : description,
    });

    res.json({
      success: true,
      data: {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        payment_id: payment.id,
        key_id: keyId,
        original_amount: amount,
        discount_amount: discount,
        final_amount: finalAmount,
        coupon_applied: !!coupon_code,
        coupon_code: coupon_code || null,
      }
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({ success: false, message: 'Payment creation failed.' });
  }
};

// Verify Razorpay payment
exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, payment_id } = req.body;

    const { keySecret } = await getRazorpayInstance();
    if (!keySecret) {
      return res.status(500).json({ success: false, message: 'Razorpay not configured.' });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
    }

    const payment = await Payment.findByPk(payment_id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found.' });
    }

    await payment.update({
      gateway_payment_id: razorpay_payment_id,
      gateway_signature: razorpay_signature,
      status: 'completed',
      paid_at: new Date()
    });

    // Update application payment status
    if (payment.application_id) {
      await Application.update(
        { payment_status: 'completed' },
        { where: { id: payment.application_id } }
      );
    }

    res.json({ success: true, message: 'Payment verified.', data: payment });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed.' });
  }
};

// Create Stripe checkout session
exports.createStripeSession = async (req, res) => {
  try {
    const { amount, currency = 'usd', application_id, description, coupon_code } = req.body;

    if (!stripe) {
      return res.status(500).json({ success: false, message: 'Stripe not configured.' });
    }

    // Server-side coupon validation
    const { discount } = await calculateCouponDiscount(coupon_code, amount);
    const finalAmount = Math.max(0, Math.round((amount - discount) * 100) / 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency,
          product_data: { name: description || 'University Application Fee' },
          unit_amount: Math.round(finalAmount * 100)
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `${config.frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.frontendUrl}/payment/cancel`,
      metadata: { application_id, student_id: req.userId, coupon_code: coupon_code || '' }
    });

    const payment = await Payment.create({
      student_id: req.userId,
      application_id,
      amount: finalAmount,
      currency,
      gateway: 'stripe',
      gateway_order_id: session.id,
      status: 'created',
      description
    });

    res.json({
      success: true,
      data: { session_id: session.id, url: session.url, payment_id: payment.id }
    });
  } catch (error) {
    console.error('Create Stripe session error:', error);
    res.status(500).json({ success: false, message: 'Payment creation failed.' });
  }
};

// Initialize Stripe
let stripe = null;
try {
  if (config.stripe.secretKey) {
    stripe = require('stripe')(config.stripe.secretKey);
  }
} catch (e) {}

// Stripe webhook
exports.stripeWebhook = async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
    } catch (err) {
      return res.status(400).json({ success: false, message: 'Webhook verification failed.' });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const payment = await Payment.findOne({ where: { gateway_order_id: session.id } });
      if (payment) {
        await payment.update({
          gateway_payment_id: session.payment_intent,
          status: 'completed',
          paid_at: new Date()
        });

        if (payment.application_id) {
          await Application.update(
            { payment_status: 'completed' },
            { where: { id: payment.application_id } }
          );
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed.' });
  }
};

// Get payment history
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { student_id: req.userId },
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Get all payments
exports.getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, gateway } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;
    if (gateway) where.gateway = gateway;

    const { count, rows } = await Payment.findAndCountAll({
      where,
      include: [{ model: require('../models').Student, as: 'student', attributes: ['first_name', 'last_name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: {
        payments: rows,
        pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

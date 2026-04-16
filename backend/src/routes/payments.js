const router = require('express').Router();
const pay = require('../controllers/paymentController');
const { authenticate, isStudent, isAdmin } = require('../middleware/auth');
const { Setting } = require('../models');

router.post('/razorpay/create', authenticate, isStudent, pay.createRazorpayOrder);
router.post('/razorpay/order', authenticate, isStudent, pay.createRazorpayOrder); // alias
router.post('/razorpay/verify', authenticate, isStudent, pay.verifyRazorpayPayment);
router.post('/stripe/create', authenticate, isStudent, pay.createStripeSession);
router.post('/stripe/session', authenticate, isStudent, pay.createStripeSession); // alias
router.post('/stripe/webhook', pay.stripeWebhook);
router.get('/history', authenticate, pay.getPayments);
router.get('/all', authenticate, isAdmin, pay.getAllPayments);

// Public endpoint: return only the Razorpay public key ID (never the secret)
router.get('/config', async (req, res) => {
  try {
    const keySetting = await Setting.findOne({ where: { key: 'razorpay_key_id' } });
    res.json({
      success: true,
      data: {
        razorpay_key_id: keySetting ? keySetting.value : '',
        razorpay_configured: !!(keySetting && keySetting.value),
      }
    });
  } catch (error) {
    res.json({ success: true, data: { razorpay_key_id: '', razorpay_configured: false } });
  }
});

module.exports = router;


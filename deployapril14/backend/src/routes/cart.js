const router = require('express').Router();
const cart = require('../controllers/cartController');
const { authenticate, isStudent } = require('../middleware/auth');

router.get('/', authenticate, isStudent, cart.getCart);
router.post('/', authenticate, isStudent, cart.addToCart);
router.delete('/clear', authenticate, isStudent, cart.clearCart);
router.delete('/:id', authenticate, isStudent, cart.removeFromCart);

module.exports = router;

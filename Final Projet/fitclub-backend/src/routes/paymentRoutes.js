const express = require('express');
const router = express.Router();
const { processPayment, stripeWebhook, getPaymentStatus } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);
router.post('/process', protect, processPayment);
router.get('/:id', protect, getPaymentStatus);

module.exports = router;
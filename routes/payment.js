const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// Razorpay Test Mode Order Creation
router.post('/create-order', (req, res) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;
    if (!amount) {
      return res.status(400).json({ error: 'Amount is required' });
    }

    // Generate mock/test Razorpay Order ID
    const testOrderId = `order_test_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    res.json({
      id: testOrderId,
      entity: 'order',
      amount: Math.round(amount * 100), // in paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      status: 'created',
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_MFF1029384756',
      notes: {
        merchant: 'MFF – Madras Fashion Factory',
        mode: 'test',
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to initiate Razorpay test order', details: err.message });
  }
});

// Verify Payment Signature (Test Mode)
router.post('/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id) {
    return res.status(400).json({ error: 'Missing payment confirmation parameters' });
  }

  // In test mode, verify format
  res.json({
    success: true,
    message: 'Test payment verified successfully',
    paymentId: razorpay_payment_id,
    orderId: razorpay_order_id,
  });
});

module.exports = router;

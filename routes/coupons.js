const express = require('express');
const router = express.Router();
const { memoryStore } = require('../db');

// Validate Coupon
router.post('/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) {
    return res.status(400).json({ error: 'Coupon code is required' });
  }

  const coupon = memoryStore.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.active);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or expired coupon code' });
  }

  if (subtotal && subtotal < coupon.minSpend) {
    return res.status(400).json({
      error: `Coupon requires a minimum spend of ₹${coupon.minSpend}`,
    });
  }

  res.json({
    valid: true,
    code: coupon.code,
    discountPercent: coupon.discount,
    minSpend: coupon.minSpend,
  });
});

module.exports = router;

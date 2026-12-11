const express = require('express');
const router = express.Router();
const { memoryStore } = require('../db');

// Create Order
router.post('/', (req, res) => {
  try {
    const { items, address, paymentMethod, couponCode, subtotal, discount, deliveryCharge, total } = req.body;

    if (!items || items.length === 0 || !address) {
      return res.status(400).json({ error: 'Order must include items and delivery address' });
    }

    const orderId = `MFF-${Date.now().toString().slice(-6)}`;
    const newOrder = {
      id: orderId,
      customerName: address.name,
      customerEmail: address.email || 'customer@mff.in',
      customerPhone: address.phone,
      address,
      items,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
      status: 'Confirmed',
      subtotal: subtotal || 0,
      discount: discount || 0,
      deliveryCharge: deliveryCharge || 0,
      total: total || 0,
      date: new Date().toISOString(),
    };

    memoryStore.orders.unshift(newOrder);

    res.status(201).json({
      message: 'Order placed successfully',
      order: newOrder,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process order', details: err.message });
  }
});

// Get User Orders
router.get('/', (req, res) => {
  res.json({ orders: memoryStore.orders });
});

// Get Order By ID
router.get('/:id', (req, res) => {
  const order = memoryStore.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json({ order });
});

module.exports = router;

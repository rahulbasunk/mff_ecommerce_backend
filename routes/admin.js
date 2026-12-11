const express = require('express');
const router = express.Router();
const { memoryStore } = require('../db');

// GET /api/admin/stats
router.get('/stats', (req, res) => {
  const totalSales = memoryStore.orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0) + 248900;
  const totalOrders = memoryStore.orders.length + 142;
  const totalCustomers = 328;
  const activeProducts = memoryStore.products.length;

  res.json({
    totalSales,
    totalOrders,
    totalCustomers,
    activeProducts,
    recentOrders: memoryStore.orders.slice(0, 5),
  });
});

// POST /api/admin/products - Add product
router.post('/products', (req, res) => {
  try {
    const { name, category, price, originalPrice, description, fabric, fit, images, stock } = req.body;
    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const numPrice = Number(price);
    const numOrig = Number(originalPrice) || Math.round(numPrice * 1.5);
    const discount = Math.round(((numOrig - numPrice) / numOrig) * 100);

    const newProd = {
      id: `p${Date.now()}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: category || 'oversized-tshirts',
      price: numPrice,
      originalPrice: numOrig,
      discount,
      description: description || 'Premium Madras urban menswear staple.',
      fabric: fabric || '100% Cotton',
      fit: fit || 'Oversized Fit',
      images: images && images.length > 0 ? images : ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'],
      colors: [{ name: 'Black', hex: '#000000' }, { name: 'White', hex: '#FFFFFF' }],
      sizes: [
        { label: 'S', available: true },
        { label: 'M', available: true },
        { label: 'L', available: true },
        { label: 'XL', available: true },
      ],
      tags: ['new'],
      isNew: true,
      stock: Number(stock) || 50,
      rating: 4.8,
    };

    memoryStore.products.unshift(newProd);
    res.status(201).json({ message: 'Product created', product: newProd });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product', details: err.message });
  }
});

// PUT /api/admin/products/:id - Edit product
router.put('/products/:id', (req, res) => {
  try {
    const index = memoryStore.products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const existing = memoryStore.products[index];
    const { name, category, price, originalPrice, description, fabric, fit, images, stock } = req.body;

    const numPrice = price !== undefined ? Number(price) : existing.price;
    const numOrig = originalPrice !== undefined ? Number(originalPrice) : existing.originalPrice;
    const discount = Math.round(((numOrig - numPrice) / numOrig) * 100);

    const updated = {
      ...existing,
      name: name || existing.name,
      slug: name ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : existing.slug,
      category: category || existing.category,
      price: numPrice,
      originalPrice: numOrig,
      discount,
      description: description !== undefined ? description : existing.description,
      fabric: fabric || existing.fabric,
      fit: fit || existing.fit,
      images: images && images.length > 0 ? images : existing.images,
      stock: stock !== undefined ? Number(stock) : existing.stock,
      updatedAt: new Date().toISOString(),
    };

    memoryStore.products[index] = updated;
    res.json({ message: 'Product updated successfully', product: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product', details: err.message });
  }
});

// DELETE /api/admin/products/:id
router.delete('/products/:id', (req, res) => {
  const index = memoryStore.products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  memoryStore.products.splice(index, 1);
  res.json({ message: 'Product removed successfully' });
});

// PATCH /api/admin/orders/:id/status
router.patch('/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const order = memoryStore.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  order.status = status;
  res.json({ message: `Order updated to ${status}`, order });
});

module.exports = router;

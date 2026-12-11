const express = require('express');
const router = express.Router();
const { memoryStore } = require('../db');

// GET /api/products
// Query params: category, search, sort, fit, minPrice, maxPrice, limit, offset
router.get('/', (req, res) => {
  try {
    const { category, search, sort, fit, minPrice, maxPrice, limit, offset } = req.query;
    let list = [...memoryStore.products];

    // Filter by Category
    if (category) {
      list = list.filter(p => p.category === category);
    }

    // Filter by Search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Filter by Fit
    if (fit) {
      list = list.filter(p => p.fit === fit);
    }

    // Filter by Price Range
    if (minPrice) list = list.filter(p => p.price >= Number(minPrice));
    if (maxPrice) list = list.filter(p => p.price <= Number(maxPrice));

    // Sort
    if (sort === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'new-arrivals') {
      list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else if (sort === 'best-sellers') {
      list.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
    }

    const total = list.length;
    const pageLimit = limit ? Number(limit) : 50;
    const pageOffset = offset ? Number(offset) : 0;
    const paginated = list.slice(pageOffset, pageOffset + pageLimit);

    res.json({
      total,
      limit: pageLimit,
      offset: pageOffset,
      products: paginated,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve products', details: err.message });
  }
});

// GET /api/products/:slug
router.get('/:slug', (req, res) => {
  const { slug } = req.params;
  const product = memoryStore.products.find(p => p.slug === slug || p.id === slug);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ product });
});

// GET /api/categories
router.get('/meta/categories', (req, res) => {
  res.json({ categories: memoryStore.categories });
});

module.exports = router;

const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL Pool (optional if DATABASE_URL or PG environment is configured)
let pool = null;
if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });
    console.log('PostgreSQL Pool initialized');
  } catch (err) {
    console.warn('PostgreSQL connection error, falling back to embedded memory store:', err.message);
  }
}

// Embedded in-memory store pre-populated with our 40 premium products & sample data
const memoryStore = {
  users: [
    {
      id: 1,
      name: 'Aditya Raman',
      email: 'aditya@mff.in',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890', // mock hash
      role: 'admin',
      phone: '+91 98765 43210',
    },
    {
      id: 2,
      name: 'Vikram Sundaram',
      email: 'vikram@example.com',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890',
      role: 'customer',
      phone: '+91 91234 56789',
    },
  ],
  categories: [
    { id: '1', name: 'Oversized T-Shirts', slug: 'oversized-tshirts', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80' },
    { id: '2', name: 'Regular T-Shirts', slug: 'regular-tshirts', image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80' },
    { id: '3', name: 'Polo T-Shirts', slug: 'polo-tshirts', image: 'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&q=80' },
    { id: '4', name: 'Casual Shirts', slug: 'casual-shirts', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80' },
    { id: '5', name: 'Formal Shirts', slug: 'formal-shirts', image: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80' },
    { id: '6', name: 'Linen Shirts', slug: 'linen-shirts', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=600&q=80' },
    { id: '7', name: 'Jeans', slug: 'jeans', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80' },
    { id: '8', name: 'Baggy Jeans', slug: 'baggy-jeans', image: 'https://images.unsplash.com/photo-1555689502-c4b22d76c56f?w=600&q=80' },
    { id: '9', name: 'Cargo Pants', slug: 'cargo-pants', image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80' },
    { id: '10', name: 'Trousers', slug: 'trousers', image: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&q=80' },
    { id: '11', name: 'Jackets', slug: 'jackets', image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&q=80' },
    { id: '12', name: 'Hoodies', slug: 'hoodies', image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80' },
    { id: '13', name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80' },
  ],
  coupons: [
    { code: 'MFF10', discount: 10, minSpend: 999, active: true },
    { code: 'MADRAS20', discount: 20, minSpend: 1999, active: true },
    { code: 'NEWMFF', discount: 15, minSpend: 1499, active: true },
    { code: 'WELCOME', discount: 10, minSpend: 499, active: true },
  ],
  orders: [
    {
      id: 'MFF-849201',
      customerName: 'Arjun Krishnamurthy',
      customerEmail: 'arjun.k@gmail.com',
      total: 3998,
      status: 'Shipped',
      date: '2026-11-17T14:30:00Z',
      paymentMethod: 'UPI',
      items: [
        { productId: 'p022', name: 'The Madras Bomber', size: 'L', color: 'Black', quantity: 1, price: 3999 }
      ]
    },
    {
      id: 'MFF-849200',
      customerName: 'Siddharth Raman',
      customerEmail: 'sid.raman@yahoo.com',
      total: 1799,
      status: 'Delivered',
      date: '2026-11-16T10:15:00Z',
      paymentMethod: 'Card',
      items: [
        { productId: 'p012', name: 'Chennai Summer Linen', size: 'M', color: 'Off White', quantity: 1, price: 1799 }
      ]
    }
  ],
  products: [
    {
      id: 'p001',
      name: 'Madras Black Oversized Tee',
      slug: 'madras-black-oversized-tee',
      category: 'oversized-tshirts',
      price: 799,
      originalPrice: 1299,
      discount: 38,
      description: 'A heavyweight oversized tee crafted from 100% premium cotton. Dropped shoulders, boxy silhouette — built for the streets of Madras and beyond.',
      fabric: '100% Cotton | 220 GSM',
      fit: 'Oversized Fit',
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
        'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800&q=80',
      ],
      colors: [{ name: 'Black', hex: '#000000' }, { name: 'White', hex: '#FFFFFF' }],
      sizes: [{ label: 'S', available: true }, { label: 'M', available: true }, { label: 'L', available: true }, { label: 'XL', available: true }],
      isNew: true,
      isTrending: true,
      rating: 4.6,
      stock: 45
    },
    {
      id: 'p002',
      name: 'Urban Blanc Oversized Tee',
      slug: 'urban-blanc-oversized-tee',
      category: 'oversized-tshirts',
      price: 749,
      originalPrice: 1199,
      discount: 37,
      description: 'Clean white minimalist oversized tee. The go-to base layer for every modern wardrobe.',
      fabric: '100% Cotton | 200 GSM',
      fit: 'Oversized Fit',
      images: ['https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=80'],
      colors: [{ name: 'White', hex: '#FFFFFF' }],
      sizes: [{ label: 'M', available: true }, { label: 'L', available: true }, { label: 'XL', available: true }],
      isNew: true,
      rating: 4.4,
      stock: 60
    },
    {
      id: 'p008',
      name: 'The Madras Poplin Shirt',
      slug: 'madras-poplin-shirt',
      category: 'casual-shirts',
      price: 1299,
      originalPrice: 1999,
      discount: 35,
      description: 'Lightweight poplin shirt with a relaxed silhouette. Versatility is the new luxury.',
      fabric: '100% Cotton Poplin',
      fit: 'Relaxed Fit',
      images: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80'],
      colors: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Black', hex: '#000000' }],
      sizes: [{ label: 'S', available: true }, { label: 'M', available: true }, { label: 'L', available: true }, { label: 'XL', available: true }],
      isNew: true,
      rating: 4.6,
      stock: 55
    },
    {
      id: 'p012',
      name: 'Chennai Summer Linen',
      slug: 'chennai-summer-linen',
      category: 'linen-shirts',
      price: 1799,
      originalPrice: 2799,
      discount: 36,
      description: 'Pure linen shirt designed for coastal heat. Breathable, natural, effortlessly cool.',
      fabric: '100% Pure Linen',
      fit: 'Relaxed Fit',
      images: ['https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=800&q=80'],
      colors: [{ name: 'Off White', hex: '#FAF9F6' }, { name: 'Black', hex: '#000000' }],
      sizes: [{ label: 'S', available: true }, { label: 'M', available: true }, { label: 'L', available: true }, { label: 'XL', available: true }],
      isNew: true,
      rating: 4.8,
      stock: 75
    },
    {
      id: 'p014',
      name: 'Dark Indigo Slim Jeans',
      slug: 'dark-indigo-slim-jeans',
      category: 'jeans',
      price: 1999,
      originalPrice: 3199,
      discount: 37,
      description: 'Deep indigo denim with a sleek silhouette. Modern stretch denim engineered for all-day comfort.',
      fabric: '98% Cotton 2% Elastane | 11 oz',
      fit: 'Slim Fit',
      images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80'],
      colors: [{ name: 'Dark Indigo', hex: '#1B2A4A' }],
      sizes: [{ label: '30', available: true }, { label: '32', available: true }, { label: '34', available: true }],
      isBestSeller: true,
      rating: 4.5,
      stock: 95
    },
    {
      id: 'p022',
      name: 'The Madras Bomber',
      slug: 'the-madras-bomber',
      category: 'jackets',
      price: 3999,
      originalPrice: 6499,
      discount: 38,
      description: 'Premium nylon bomber jacket with satin lining. Minimal exterior, luxurious inside.',
      fabric: 'Nylon Shell | Satin Lining',
      fit: 'Regular Fit',
      images: ['https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=800&q=80'],
      colors: [{ name: 'Black', hex: '#000000' }],
      sizes: [{ label: 'S', available: true }, { label: 'M', available: true }, { label: 'L', available: true }, { label: 'XL', available: true }],
      isNew: true,
      rating: 4.9,
      stock: 25
    }
  ]
};

module.exports = {
  pool,
  memoryStore,
};

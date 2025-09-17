import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all stores
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let query = `
      SELECT s.*, 
             u.name as owner_name,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    
    const params = [];

    if (search) {
      query += ` AND (s.name LIKE ? OR s.address LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` GROUP BY s.id`;
    query += ` ORDER BY s.${sortBy} ${sortOrder}`;

    const [stores] = await pool.execute(query, params);

    // If user is not admin, get their ratings for each store
    if (req.user.role !== 'admin') {
      const storeIds = stores.map(store => store.id);
      if (storeIds.length > 0) {
        const [userRatings] = await pool.execute(
          `SELECT store_id, rating FROM ratings WHERE user_id = ? AND store_id IN (${storeIds.map(() => '?').join(',')})`,
          [req.user.id, ...storeIds]
        );

        const ratingsMap = {};
        userRatings.forEach(rating => {
          ratingsMap[rating.store_id] = rating.rating;
        });

        stores.forEach(store => {
          store.user_rating = ratingsMap[store.id] || 0;
        });
      }
    }

    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create store (admin only)
router.post('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ message: 'Store name is required' });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Valid email is required' });
    }

    if (!address || address.length > 400) {
      return res.status(400).json({ message: 'Address must be maximum 400 characters' });
    }

    // Check if store exists
    const [existingStores] = await pool.execute('SELECT id FROM stores WHERE email = ?', [email]);
    if (existingStores.length > 0) {
      return res.status(400).json({ message: 'Store already exists' });
    }

    // If owner_id provided, verify it's a store_owner
    if (owner_id) {
      const [owners] = await pool.execute('SELECT id FROM users WHERE id = ? AND role = ?', [owner_id, 'store_owner']);
      if (owners.length === 0) {
        return res.status(400).json({ message: 'Invalid store owner' });
      }
    }

    // Create store
    await pool.execute(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id || null]
    );

    res.status(201).json({ message: 'Store created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get store owner's store details
router.get('/my-store', authenticateToken, requireRole(['store_owner']), async (req, res) => {
  try {
    const [stores] = await pool.execute(`
      SELECT s.*, 
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = ?
      GROUP BY s.id
    `, [req.user.id]);

    if (stores.length === 0) {
      return res.status(404).json({ message: 'No store found for this owner' });
    }

    res.json(stores[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get store ratings (for store owners)
router.get('/my-store/ratings', authenticateToken, requireRole(['store_owner']), async (req, res) => {
  try {
    const [ratings] = await pool.execute(`
      SELECT r.*, u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      WHERE s.owner_id = ?
      ORDER BY r.created_at DESC
    `, [req.user.id]);

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
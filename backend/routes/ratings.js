import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Submit or update rating
router.post('/', authenticateToken, requireRole(['user']), async (req, res) => {
  try {
    const { store_id, rating } = req.body;

    // Validation
    if (!store_id || !rating) {
      return res.status(400).json({ message: 'Store ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if store exists
    const [stores] = await pool.execute('SELECT id FROM stores WHERE id = ?', [store_id]);
    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user already rated this store
    const [existingRatings] = await pool.execute(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [req.user.id, store_id]
    );

    if (existingRatings.length > 0) {
      // Update existing rating
      await pool.execute(
        'UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?',
        [rating, req.user.id, store_id]
      );
      res.json({ message: 'Rating updated successfully' });
    } else {
      // Create new rating
      await pool.execute(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
        [req.user.id, store_id, rating]
      );
      res.status(201).json({ message: 'Rating submitted successfully' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all ratings (admin only)
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [ratings] = await pool.execute(`
      SELECT r.*, u.name as user_name, s.name as store_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      ORDER BY r.created_at DESC
    `);

    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
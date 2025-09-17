import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Admin dashboard stats
router.get('/admin/stats', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    // Get total users
    const [totalUsers] = await pool.execute('SELECT COUNT(*) as count FROM users');
    
    // Get total stores
    const [totalStores] = await pool.execute('SELECT COUNT(*) as count FROM stores');
    
    // Get total ratings
    const [totalRatings] = await pool.execute('SELECT COUNT(*) as count FROM ratings');

    res.json({
      totalUsers: totalUsers[0].count,
      totalStores: totalStores[0].count,
      totalRatings: totalRatings[0].count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
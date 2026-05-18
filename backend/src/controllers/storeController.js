const { pool } = require('../config/database');

const getStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    const userId = req.user.id;

    const allowedSort = ['name', 'address', 'avg_rating'];
    const safeSortBy = allowedSort.includes(sortBy) ? sortBy : 'name';
    const safeSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let query = `
      SELECT s.id, s.name, s.address, s.email,
        ROUND(AVG(r.rating), 1) as avg_rating,
        COUNT(r.id) as rating_count,
        (SELECT rating FROM ratings WHERE user_id = ? AND store_id = s.id LIMIT 1) as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [userId];

    if (name) { query += ' AND s.name LIKE ?'; params.push(`%${name}%`); }
    if (address) { query += ' AND s.address LIKE ?'; params.push(`%${address}%`); }

    query += ` GROUP BY s.id ORDER BY ${safeSortBy === 'avg_rating' ? 'avg_rating' : `s.${safeSortBy}`} ${safeSortOrder}`;

    const [stores] = await pool.query(query, params);
    res.json(stores);
  } catch (err) {
    console.error('Get stores error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const submitRating = async (req, res) => {
  try {
    const { rating } = req.body;
    const { storeId } = req.params;
    const userId = req.user.id;

    const [stores] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) return res.status(404).json({ message: 'Store not found' });

    const [existing] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existing.length > 0) {
      await pool.query(
        'UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?',
        [rating, userId, storeId]
      );
      return res.json({ message: 'Rating updated successfully' });
    }

    await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
      [userId, storeId, rating]
    );

    res.status(201).json({ message: 'Rating submitted successfully' });
  } catch (err) {
    console.error('Submit rating error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Store Owner dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const [stores] = await pool.query('SELECT id FROM stores WHERE owner_id = ?', [ownerId]);
    if (stores.length === 0) {
      return res.json({ avgRating: null, raters: [], storeId: null, storeName: null });
    }

    const storeId = stores[0].id;

    const [[storeInfo]] = await pool.query(
      `SELECT s.name, ROUND(AVG(r.rating), 1) as avg_rating, COUNT(r.id) as rating_count
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.id = ?
       GROUP BY s.id`,
      [storeId]
    );

    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.updated_at DESC`,
      [storeId]
    );

    res.json({
      storeId,
      storeName: storeInfo?.name,
      avgRating: storeInfo?.avg_rating,
      ratingCount: storeInfo?.rating_count,
      raters,
    });
  } catch (err) {
    console.error('Owner dashboard error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getStores, submitRating, getOwnerDashboard };

const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const getDashboardStats = async (req, res) => {
  try {
    const [[userCount]] = await pool.query(
      "SELECT COUNT(*) as count FROM users WHERE role != 'admin'"
    );
    const [[storeCount]] = await pool.query('SELECT COUNT(*) as count FROM stores');
    const [[ratingCount]] = await pool.query('SELECT COUNT(*) as count FROM ratings');

    res.json({
      totalUsers: userCount.count,
      totalStores: storeCount.count,
      totalRatings: ratingCount.count,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    const allowedSort = ['name', 'email', 'address', 'role', 'created_at'];
    const safeSortBy = allowedSort.includes(sortBy) ? sortBy : 'name';
    const safeSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
        (SELECT ROUND(AVG(r.rating), 1) FROM ratings r 
         JOIN stores s ON r.store_id = s.id 
         WHERE s.owner_id = u.id) as store_rating
      FROM users u
      WHERE 1=1
    `;
    const params = [];

    if (name) { query += ' AND u.name LIKE ?'; params.push(`%${name}%`); }
    if (email) { query += ' AND u.email LIKE ?'; params.push(`%${email}%`); }
    if (address) { query += ' AND u.address LIKE ?'; params.push(`%${address}%`); }
    if (role) { query += ' AND u.role = ?'; params.push(role); }

    query += ` ORDER BY u.${safeSortBy} ${safeSortOrder}`;

    const [users] = await pool.query(query, params);
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getUserById = async (req, res) => {
  try {
    const [users] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
        (SELECT ROUND(AVG(r.rating), 1) FROM ratings r 
         JOIN stores s ON r.store_id = s.id 
         WHERE s.owner_id = u.id) as store_rating
       FROM users u WHERE u.id = ?`,
      [req.params.id]
    );
    if (users.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(users[0]);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({ message: 'User created successfully', userId: result.insertId });
  } catch (err) {
    console.error('Create user error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    const allowedSort = ['name', 'email', 'address', 'avg_rating'];
    const safeSortBy = allowedSort.includes(sortBy) ? sortBy : 'name';
    const safeSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at,
        ROUND(AVG(r.rating), 1) as avg_rating,
        COUNT(r.id) as rating_count
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    if (name) { query += ' AND s.name LIKE ?'; params.push(`%${name}%`); }
    if (email) { query += ' AND s.email LIKE ?'; params.push(`%${email}%`); }
    if (address) { query += ' AND s.address LIKE ?'; params.push(`%${address}%`); }

    query += ` GROUP BY s.id ORDER BY ${safeSortBy === 'avg_rating' ? 'avg_rating' : `s.${safeSortBy}`} ${safeSortOrder}`;

    const [stores] = await pool.query(query, params);
    res.json(stores);
  } catch (err) {
    console.error('Get stores error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    const [existing] = await pool.query('SELECT id FROM stores WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Store email already registered' });
    }

    if (owner_id) {
      const [owners] = await pool.query(
        "SELECT id FROM users WHERE id = ? AND role = 'store_owner'",
        [owner_id]
      );
      if (owners.length === 0) {
        return res.status(400).json({ message: 'Invalid store owner' });
      }
    }

    const [result] = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id || null]
    );

    res.status(201).json({ message: 'Store created successfully', storeId: result.insertId });
  } catch (err) {
    console.error('Create store error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getStoreOwners = async (req, res) => {
  try {
    const [owners] = await pool.query(
      "SELECT id, name, email FROM users WHERE role = 'store_owner' ORDER BY name ASC"
    );
    res.json(owners);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
  getStoreOwners,
};

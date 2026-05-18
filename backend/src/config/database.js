const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'store_rating_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const initializeDatabase = async () => {
  let conn;

  try {
    conn = await pool.getConnection();

    console.log('✅ MySQL Connected');

    // USERS TABLE
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        address VARCHAR(400),
        role ENUM('admin', 'user', 'store_owner') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // STORES TABLE
    await conn.query(`
      CREATE TABLE IF NOT EXISTS stores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        address VARCHAR(400),
        owner_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id)
          REFERENCES users(id)
          ON DELETE SET NULL
      )
    `);

    // RATINGS TABLE
    await conn.query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        store_id INT NOT NULL,
        rating TINYINT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT chk_rating
          CHECK (rating >= 1 AND rating <= 5),

        UNIQUE KEY unique_user_store (user_id, store_id),

        FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        FOREIGN KEY (store_id)
          REFERENCES stores(id)
          ON DELETE CASCADE
      )
    `);

    // CHECK ADMIN
    const [admins] = await conn.query(`
      SELECT id FROM users
      WHERE role = 'admin'
      LIMIT 1
    `);

    // CREATE DEFAULT ADMIN
    if (admins.length === 0) {
      const bcrypt = require('bcryptjs');

      const hashedPassword = await bcrypt.hash(
        'Admin@123',
        10
      );

      await conn.query(
        `
        INSERT INTO users
        (name, email, password, address, role)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          'System Administrator',
          'admin@storerating.com',
          hashedPassword,
          'Admin Address',
          'admin',
        ]
      );

      console.log(
        '✅ Default Admin Created'
      );
      console.log(
        'Email: admin@storerating.com'
      );
      console.log(
        'Password: Admin@123'
      );
    }

    console.log('✅ Database initialized successfully');

  } catch (err) {
    console.error('❌ Database Error:', err.message);
    process.exit(1);
  } finally {
    if (conn) conn.release();
  }
};

module.exports = {
  pool,
  initializeDatabase,
};
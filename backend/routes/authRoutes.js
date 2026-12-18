const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'campure_dev_secret_change_in_prod';

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required!',
    });
  }

  const cleanUsername = String(username).trim();
  const sql = 'SELECT * FROM users WHERE username = ? LIMIT 1';

  db.query(sql, [cleanUsername], async (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error!' });
    }

    if (results.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid username or password!' });
    }

    const user = results[0];

    try {
      const isMatch = await bcrypt.compare(String(password), user.password || '');
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid username or password!' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '8h' }
      );

      res.json({
        success: true,
        message: 'Login successful!',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email || '',
          full_name: user.full_name || user.username,
          role: user.role,
        },
      });
    } catch (compareErr) {
      console.error('Bcrypt compare error:', compareErr);
      return res.status(500).json({ success: false, message: 'Internal server error!' });
    }
  });
});

module.exports = router;
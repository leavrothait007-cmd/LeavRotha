const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../config/db');

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required!" });
  }

  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";

  db.query(sql, [username, password], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: "Internal server error!" });
    }

    if (results.length > 0) {
      const user = results[0];

      // បង្កើត JWT Token ដោយបញ្ចូល role ចូលទៅជាមួយ
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        'YOUR_SECRET_KEY',       // ⚠️ គួរផ្លាស់ទៅ .env (process.env.JWT_SECRET)
        { expiresIn: '8h' }
      );

      res.json({
        success: true,
        message: "Login successful!",
        token,
        user: { id: user.id, username: user.username, role: user.role }
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid username or password!" });
    }
  });
});

module.exports = router;
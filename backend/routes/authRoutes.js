const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Route សម្រាប់ពិនិត្យការ Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // ត្រួតពិនិត្យថាមានបញ្ចូលទិន្នន័យត្រឹមត្រូវ
  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required!" });
  }

  // កែសម្រួល៖ ស្វែងរកតែតាម username ដែលអ្នកបានបញ្ចូលក្នុង DB ជា Email រួចហើយ
  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
  
  db.query(sql, [username, password], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: "Internal server error!" });
    }

    if (results.length > 0) {
      // ជោគជ័យ
      res.json({ success: true, message: "Login successful!" });
    } else {
      // បរាជ័យ
      res.status(401).json({ success: false, message: "Invalid username or password!" });
    }
  });
});

module.exports = router;
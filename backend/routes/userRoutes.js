const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'campure_dev_secret_change_in_prod';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'មិនមានសិទ្ធិចូលប្រើ (Missing Token)!' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token ផុតកំណត់ ឬមិនត្រឹមត្រូវ!' });
  }
};

// GET /api/users
router.get('/', verifyToken, (req, res) => {
  const sql = `
    SELECT
      id,
      staff_id,
      username,
      COALESCE(email, '') AS email,
      COALESCE(full_name, username) AS full_name,
      role,
      created_at
    FROM users
    ORDER BY id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ success: false, message: 'មានបញ្ហានៅលើ Server!' });
    }
    res.json({ success: true, users: results });
  });
});

// POST /api/users
router.post('/', verifyToken, async (req, res) => {
  const { staff_id, username, email, full_name, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'សូមបញ្ចូល Username និង Password!'
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const safeRole = role || 'admin';
    const cleanUsername = String(username).trim();

    const sql = `
      INSERT INTO users (staff_id, username, email, full_name, password, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        staff_id || null,
        cleanUsername,
        email ? String(email).trim() : null,
        full_name ? String(full_name).trim() : cleanUsername,
        hashedPassword,
        safeRole
      ],
      (err, result) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
              success: false,
              message: 'គណនីនេះមានរួចហើយ!'
            });
          }
          console.error('Error creating user:', err);
          return res.status(500).json({ success: false, message: 'មិនអាចបង្កើតគណនីបានទេ!' });
        }

        res.status(201).json({
          success: true,
          message: 'បង្កើតគណនីបានជោគជ័យ!',
          user: {
            id: result.insertId,
            staff_id: staff_id || null,
            username: cleanUsername,
            email: email || '',
            full_name: full_name || cleanUsername,
            role: safeRole
          }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ success: false, message: 'មានបញ្ហាក្នុងការเข้ารหัสពាក្យសម្ងាត់!' });
  }
});

// DELETE /api/users/:id
router.delete('/:id', verifyToken, (req, res) => {
  const targetId = Number(req.params.id);

  if (!targetId) {
    return res.status(400).json({ success: false, message: 'ID មិនត្រឹមត្រូវ!' });
  }

  if (req.user && Number(req.user.id) === targetId) {
    return res.status(400).json({
      success: false,
      message: 'អ្នកមិនអាចលុបគណនីដែលកំពុង Login ផ្ទាល់ខ្លួនបានទេ!'
    });
  }

  db.query('SELECT id, role FROM users WHERE id = ? LIMIT 1', [targetId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'មានបញ្ហានៅលើ Server!' });
    }
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'រកមិនឃើញគណនីនេះទេ!' });
    }
    if (String(rows[0].role).toLowerCase() === 'super_admin' || String(rows[0].role).toLowerCase() === 'super admin') {
      return res.status(403).json({
        success: false,
        message: 'មិនអនុញ្ញាតឱ្យលុបគណនី Super Admin ទេ!'
      });
    }

    db.query('DELETE FROM users WHERE id = ?', [targetId], (delErr) => {
      if (delErr) {
        return res.status(500).json({ success: false, message: 'មិនអាចលុបគណនីបានទេ!' });
      }
      res.json({ success: true, message: 'លុបគណនីបានជោគជ័យ!' });
    });
  });
});

module.exports = router;
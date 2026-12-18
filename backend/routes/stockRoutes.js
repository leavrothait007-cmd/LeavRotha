// backend/routes/stockRoutes.js
// ត្រូវការ: npm install multer   (បើមិនទាន់មាន)
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const ctrl = require('../controllers/stockController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// ទាញ middleware ផ្ទៀងផ្ទាត់ token ពី authMiddleware.js របស់អ្នក
// (សាកល្បងឈ្មោះទូទៅ។ បើឈ្មោះរបស់អ្នកខុស សូមកែត្រង់នេះ)
const verifyToken =
  (typeof auth === 'function' && auth) ||
  auth.verifyToken ||
  auth.authenticateToken ||
  auth.protect ||
  auth.authMiddleware ||
  ((req, res, next) => next()); // បើរកមិនឃើញ => មិនទាន់ការពារ (សូមកែ!)

// role ដែលអនុញ្ញាតឲ្យកែ
const EDIT_ROLES = ['admin', 'super_admin', 'superadmin', 'administrator', 'stock'];
const requireEditor = (req, res, next) => {
  // authMiddleware ផ្សេងៗដាក់ព័ត៌មាន user ក្នុងកន្លែងខុសគ្នា ដូច្នេះសាកល្បងឲ្យអស់
  const raw =
    req.user?.role ??
    req.user?.role_name ??
    req.user?.type ??
    req.userRole ??
    req.role ??
    req.auth?.role ??
    req.decoded?.role ??
    '';
  const role = String(raw).trim().toLowerCase().replace(/[\s-]+/g, '_');

  // debug: មើលក្នុង terminal ថា authMiddleware ផ្តល់អ្វីមក
  console.log('[stock] auth check →', { user: req.user, userRole: req.userRole, role: req.role, resolved: role });

  if (!EDIT_ROLES.includes(role)) {
    return res.status(403).json({ message: 'អ្នកមិនមានសិទ្ធិកែប្រែស្តុកទេ' });
  }
  next();
};

// ===== upload រូបភាព =====
const uploadDir = path.join(__dirname, '..', 'uploads'); // ត្រូវតែជាថតដែល express.static('/uploads') ប្រើ
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `stock-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) return cb(null, true);
    cb(new Error('អនុញ្ញាតតែរូបភាព jpg, png, webp, gif'));
  },
});

// ===== ផលិតផល =====
router.get('/products', verifyToken, ctrl.getProducts);
router.post('/products', verifyToken, requireEditor, upload.single('image'), ctrl.createProduct);
router.put('/products/:id', verifyToken, requireEditor, upload.single('image'), ctrl.updateProduct);
router.delete('/products/:id', verifyToken, requireEditor, ctrl.deleteProduct);

// ===== ចូល / ចេញ =====
router.get('/movements', verifyToken, ctrl.getMovements);
router.post('/movements', verifyToken, requireEditor, ctrl.createMovement);
router.put('/movements/:id', verifyToken, requireEditor, ctrl.updateMovement);
router.delete('/movements/:id', verifyToken, requireEditor, ctrl.deleteMovement);

// កំហុស upload (multer)
router.use((err, req, res, next) => {
  res.status(400).json({ message: err.message || 'Upload មានបញ្ហា' });
});

module.exports = router;
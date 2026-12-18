
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const controller = require('../controllers/careerController');
const { verifyToken } = require('../middleware/authMiddleware');

// CREATE UPLOAD FOLDER
const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// MULTER STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    const filename = `career-${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`;

    cb(null, filename);
  }
});

// IMAGE VALIDATION
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG and WEBP images are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// ======================================
// PUBLIC CAREERS - WEBSITE
// ======================================

router.get('/public', controller.getAllCareers);

// ======================================
// ADMIN CAREERS
// ======================================

router.get('/', verifyToken, controller.getAllCareers);

router.get('/:id', verifyToken, controller.getCareerById);

router.post(
  '/',
  verifyToken,
  upload.single('poster_image'),
  controller.createCareer
);

router.put(
  '/:id',
  verifyToken,
  upload.single('poster_image'),
  controller.updateCareer
);

router.delete(
  '/:id',
  verifyToken,
  controller.deleteCareer
);

// ======================================
// HANDLE UPLOAD ERRORS
// ======================================

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must not exceed 5MB.'
        : err.message
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  next();
});

module.exports = router;

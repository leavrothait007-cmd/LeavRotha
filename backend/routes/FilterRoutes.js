const express = require('express');
const router = express.Router();
const multer = require('multer');
const controller = require('../controllers/FilterController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// កំណត់ Folder និងការដាក់ឈ្មោះរូបភាព (ដូចផលិតផល)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload an image file.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// សាធារណៈ: ទាញយកតំរងទាំងអស់ និងតំរងមួយ (សម្រាប់ website)
router.get('/', controller.getAllFilters);
router.get('/:id', controller.getFilterById);

// admin + stock ប៉ុណ្ណោះ: បង្កើត / កែប្រែ / លុប
router.post('/', verifyToken, authorize('admin', 'stock'), upload.single('image'), controller.createFilter);
router.put('/:id', verifyToken, authorize('admin', 'stock'), upload.single('image'), controller.updateFilter);
router.delete('/:id', verifyToken, authorize('admin', 'stock'), controller.deleteFilter);

module.exports = router;
const express = require('express');
const router = express.Router();
const multer = require('multer');
const controller = require('../controllers/productController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// កំណត់ Folder និងការដាក់ឈ្មោះរូបភាព
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // ត្រូវប្រាកដថាអ្នកមាន Folder ឈ្មោះ uploads ក្នុង backend
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname); // ដាក់ឈ្មោះរូបភាពឱ្យមានតែមួយ
  }
});

// File Filter ដើម្បីពិនិត្យប្រភេទឯកសារ (អនុញ្ញាតតែរូបភាព)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload an image file.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // កំណត់ទំហំអតិបរមា 5MB
});

// ទាញយកផលិតផលទាំងអស់ (បើកសាធារណៈ)
router.get('/', controller.getAllProducts);

// ទាញយកព័ត៌មានលម្អិតផលិតផលតាម ID សម្រាប់បង្ហាញនៅหน้า Product Detail
router.get('/:id', controller.getProductById);

// បង្កើតផលិតផលថ្មី (Create): admin + stock ប៉ុណ្ណោះ
router.post('/', verifyToken, authorize('admin', 'stock'), upload.single('image'), controller.createProduct);

// កែប្រែផលិតផល (Update): admin + stock ប៉ុណ្ណោះ
router.put('/:id', verifyToken, authorize('admin', 'stock'), upload.single('image'), controller.updateProduct);

// លុបផលិតផល (Delete): admin + stock ប៉ុណ្ណោះ
router.delete('/:id', verifyToken, authorize('admin', 'stock'), controller.deleteProduct);

module.exports = router;
const express = require('express');
const router = express.Router();
const multer = require('multer');
const controller = require('../controllers/productController');

// កំណត់ Folder និងការដាក់ឈ្មោះរូបភាព
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // ត្រូវប្រាកដថាអ្នកមាន Folder ឈ្មោះ uploads ក្នុង backend
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname); // ដាក់ឈ្មោះរូបភាពឱ្យមានតែមួយ
  }
});

// បន្ថែម File Filter ដើម្បីពិនិត្យប្រភេទឯកសារ (អនុញ្ញាតតែរូបភាព)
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

// ផ្លូវសម្រាប់ទាញយកទិន្នន័យទាំងអស់ (Read)
router.get('/', controller.getAllProducts);

// ផ្លូវសម្រាប់បង្កើតផលិតផលថ្មី (Create) - បន្ថែម upload.single('image')
router.post('/', upload.single('image'), controller.createProduct);

// ផ្លូវសម្រាប់កែប្រែផលិតផល (Update) - បន្ថែម upload.single('image')
router.put('/:id', upload.single('image'), controller.updateProduct);

// ផ្លូវសម្រាប់លុបផលិតផល (Delete)
router.delete('/:id', controller.deleteProduct);

module.exports = router;
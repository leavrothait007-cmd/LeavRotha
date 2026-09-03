const express = require('express');
const router = express.Router();
const pageContentController = require('../controllers/pageContentController');
const multer = require('multer');

// កំណត់ Folder សម្រាប់ទុកដាក់រូបភាព
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname); 
  }
});

const upload = multer({ storage: storage });

router.get('/:menuId', pageContentController.getContentByMenu);
router.post('/save', upload.single('image'), pageContentController.saveContent);

module.exports = router;
const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const multer = require('multer');

// កំណត់ទីតាំង Upload រូបភាព
const upload = multer({ dest: 'uploads/' });

router.get('/', blogController.getAllBlogs);
router.post('/', upload.single('thumbnail'), blogController.createBlog);
router.delete('/:id', blogController.deleteBlog);

module.exports = router;
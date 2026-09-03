const express = require('express');
const router = express.Router();
const { getNav, createNav, updateNav, deleteNav } = require('../controllers/navController');

router.get('/', getNav);
router.post('/', createNav);
router.put('/:id', updateNav); // បន្ថែម route សម្រាប់ Update
router.delete('/:id', deleteNav);

module.exports = router;
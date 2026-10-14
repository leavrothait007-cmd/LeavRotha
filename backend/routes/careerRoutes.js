const express = require('express');
const router = express.Router();
const controller = require('../controllers/careerController');
const { verifyToken } = require('../middleware/authMiddleware');

// មានតែអ្នកដែល Login ហើយទើបអាចចូលមើល ឬបង្កើតទិន្នន័យបាន
router.get('/', verifyToken, controller.getAllCareers);
router.post('/', verifyToken, controller.createCareer);

module.exports = router;
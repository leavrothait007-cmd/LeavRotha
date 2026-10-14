const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// 1. Routes ដែលអនុញ្ញាតឱ្យបុគ្គលិកទូទៅអាចមើល ឬបញ្ជូនទិន្នន័យបាន (គ្រាន់តែត្រូវការ verifyToken ជាការស្រេច)
router.get('/staffs', verifyToken, staffController.getStaffs);
router.get('/leaves/:month/:year', verifyToken, staffController.getLeaves);
router.post('/leaves', verifyToken, staffController.addLeave);
router.post('/attendances', verifyToken, staffController.addAttendance);

// 2. Routes សម្រាប់ Admin ឬ Administration តែប៉ុណ្ណោះ (ការពារតឹងរ៉ឹងសម្រាប់ការកែប្រែ លុប និងគណនាប្រាក់ខែ)
router.put('/staffs/:id', verifyToken, authorize('admin', 'administration'), staffController.updateStaff);
router.delete('/staffs/:id', verifyToken, authorize('admin', 'administration'), staffController.deleteStaff);
router.delete('/leaves/:id', verifyToken, authorize('admin', 'administration'), staffController.deleteLeave);
router.post('/staffs', verifyToken, authorize('admin', 'administration'), staffController.addStaff);
router.get('/payroll/:month/:year', verifyToken, authorize('admin', 'administration'), staffController.getPayroll);

module.exports = router;
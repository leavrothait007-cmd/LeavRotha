const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// 1. Routes សម្រាប់ទាញយកទិន្នន័យ ឬមុខងារทั่วไปដែល Staff អាចចូលមើលបាន
router.get('/staffs', verifyToken, staffController.getStaffs);
router.get('/leaves/:month/:year', verifyToken, staffController.getLeaves);
router.post('/leaves', verifyToken, staffController.addLeave);
router.post('/attendances', verifyToken, staffController.addAttendance);

// 2. Routes សម្រាប់ Admin ឬ Administration សម្រាប់ការកែប្រែ/លុប
router.put('/staffs/:id', verifyToken, authorize('admin', 'administration'), staffController.updateStaff);
router.delete('/staffs/:id', verifyToken, authorize('admin', 'administration'), staffController.deleteStaff);
router.delete('/leaves/:id', verifyToken, authorize('admin', 'administration'), staffController.deleteLeave);
router.post('/staffs', verifyToken, authorize('admin', 'administration'), staffController.addStaff);
router.get('/payroll/:month/:year', verifyToken, authorize('admin', 'administration'), staffController.getPayroll);

module.exports = router;
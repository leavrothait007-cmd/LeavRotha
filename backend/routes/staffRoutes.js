const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');

router.put('/staffs/:id', staffController.updateStaff);
router.delete('/staffs/:id', staffController.deleteStaff);
router.delete('/leaves/:id', staffController.deleteLeave);

router.get('/staffs', staffController.getStaffs);
router.post('/staffs', staffController.addStaff);
router.post('/attendances', staffController.addAttendance);
router.get('/payroll/:month/:year', staffController.getPayroll);

// បន្ថែម Route សម្រាប់ Leaves
router.get('/leaves/:month/:year', staffController.getLeaves);
router.post('/leaves', staffController.addLeave);
module.exports = router;



const express = require('express');
const router = express.Router();
const { 
  getStaffLeaves, 
  createStaffLeave, 
  getPayrollReport 
} = require('../controllers/staffManagementController');

router.get('/leaves/:month/:year', getStaffLeaves);
router.post('/leaves', createStaffLeave);
router.get('/payroll/:month/:year', getPayrollReport);

export default router;
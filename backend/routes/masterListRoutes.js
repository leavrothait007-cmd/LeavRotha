const express = require('express');
const router = express.Router();
// ត្រូវដូរមកប្រើ masterListController វិញ ព្រោះឯកសាររបស់អ្នកឈ្មោះហ្នឹង
const masterListController = require('../controllers/masterListController');

// Routes សម្រាប់ Master List / Customers
router.get('/', masterListController.getCustomers);
router.post('/', masterListController.createCustomer);
router.put('/:id', masterListController.updateCustomer);
router.delete('/:id', masterListController.deleteCustomer);

module.exports = router;
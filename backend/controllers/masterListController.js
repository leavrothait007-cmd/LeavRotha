const MasterList = require('../models/masterListModel');

exports.getCustomers = (req, res) => {
    MasterList.getAll((err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

exports.createCustomer = (req, res) => {
    MasterList.create(req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Master List created successfully', id: result.insertId });
    });
};

exports.updateCustomer = (req, res) => {
    MasterList.update(req.params.id, req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Master List updated successfully' });
    });
};

exports.deleteCustomer = (req, res) => {
    MasterList.delete(req.params.id, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Master List deleted successfully' });
    });
};
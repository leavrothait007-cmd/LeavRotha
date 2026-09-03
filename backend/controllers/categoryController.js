const multer = require('multer');
const path = require('path');
const db = require('../config/db');

// ១. ទាញយក Category ទាំងអស់
exports.getCategories = (req, res) => {
    db.query('SELECT * FROM categories ORDER BY id DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// ២. បន្ថែម Category ថ្មី
exports.createCategory = (req, res) => {
    const { name, icon_class } = req.body;
    if (!name || !icon_class) return res.status(400).json({ message: "សូមបំពេញឈ្មោះ និង Icon!" });

    db.query('INSERT INTO categories (name, icon_class) VALUES (?, ?)', [name, icon_class], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: "Added successfully", id: result.insertId });
    });
};

// ៣. កែសម្រួល (Update) Category
exports.updateCategory = (req, res) => {
    const { id } = req.params;
    const { name, icon_class } = req.body;
    
    db.query('UPDATE categories SET name = ?, icon_class = ? WHERE id = ?', 
    [name, icon_class, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "មិនរកឃើញ Category នេះទេ!" });
        res.json({ message: "Updated successfully" });
    });
};

// ៤. លុប (Delete) Category
exports.deleteCategory = (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM categories WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "មិនរកឃើញ Category នេះទេ!" });
        res.json({ message: "Deleted successfully" });
    });
};
const express = require('express');
const router = express.Router();
const db = require('../config/db');
// Import controller ទាំងមូលដើម្បីប្រើប្រាស់ function ខាងក្នុង
const controller = require('../controllers/navController');

// ==========================================
// ១. សម្រាប់ Banner ធម្មតា (Table: banners)
// ==========================================

// ទាញយក Banner ធម្មតា
router.get('/', (req, res) => {
    db.query('SELECT * FROM banners', (err, results) => {
        if (err) return res.status(500).json({ message: "Database Error", error: err });
        res.json(results);
    });
});

// Upload Banner ធម្មតា
router.post('/upload', controller.uploadBanner);

// កែសម្រួល Banner ធម្មតា
router.put('/:id', (req, res) => {
    const { title, link } = req.body;
    db.query('UPDATE banners SET title = ?, link = ? WHERE id = ?', 
    [title, link, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Updated successfully" });
    });
});

// លុប Banner ធម្មតា
router.delete('/:id', (req, res) => {
    db.query('DELETE FROM banners WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Deleted successfully" });
    });
});

// ==========================================
// ២. សម្រាប់ Slider Homepage (Table: slider_banners)
// ==========================================

// ទាញយក Banner សម្រាប់តែ Slider
router.get('/slider', (req, res) => {
    db.query('SELECT * FROM slider_banners', (err, results) => {
        if (err) return res.status(500).json({ message: "Slider Error", error: err });
        res.json(results); 
    });
});

// Upload Slider (បន្ថែមថ្មី)
router.post('/upload-slider', controller.uploadSliderBanner);

// កែសម្រួល Slider (បន្ថែមថ្មី)
router.put('/slider/:id', (req, res) => {
    const { title, link } = req.body;
    db.query('UPDATE slider_banners SET title = ?, link = ? WHERE id = ?', 
    [title, link, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Slider updated successfully" });
    });
});

// លុប Slider (បន្ថែមថ្មី)
router.delete('/slider/:id', (req, res) => {
    db.query('DELETE FROM slider_banners WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Slider deleted successfully" });
    });
});

module.exports = router;
const multer = require('multer');
const path = require('path');
const db = require('../config/db');

// --- មុខងារសម្រាប់ Nav ---
exports.getNav = (req, res) => {
  db.query('SELECT * FROM nav_items ORDER BY `order` ASC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
};

exports.createNav = (req, res) => {
  const { name, link, parent_id, order } = req.body;
  
  // បំប្លែង parent_id ឱ្យទៅជា null ប្រសិនបើវាមិនមែនជាលេខត្រឹមត្រូវ
  const parsedParentId = (parent_id === '' || parent_id === 'null' || parent_id === undefined) ? null : parent_id;
  
  // កំណត់តម្លៃ order (បើគ្មាន δ.h ដាក់ជា 0)
  const parsedOrder = (order !== undefined && order !== '') ? Number(order) : 0;

  const sql = 'INSERT INTO nav_items (name, link, parent_id, `order`) VALUES (?, ?, ?, ?)';
  
  db.query(sql, [name, link, parsedParentId, parsedOrder], (err, result) => {
    if (err) {
      console.error("Error creating nav:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: result.insertId, name, link, parent_id: parsedParentId, order: parsedOrder });
  });
};

exports.updateNav = (req, res) => {
  const { name, link, parent_id, order } = req.body;
  
  // បំប្លែង parent_id ឱ្យទៅជា null ប្រសិនបើវាមិនមែនជាលេខត្រឹមត្រូវ
  const parsedParentId = (parent_id === '' || parent_id === 'null' || parent_id === undefined) ? null : parent_id;
  
  // កំណត់តម្លៃ order (បើគ្មាន ដាក់ជា 0)
  const parsedOrder = (order !== undefined && order !== '') ? Number(order) : 0;

  const sql = 'UPDATE nav_items SET name = ?, link = ?, parent_id = ?, `order` = ? WHERE id = ?';
  
  db.query(sql, [name, link, parsedParentId, parsedOrder, req.params.id], (err, result) => {
    if (err) {
      console.error("Error updating nav:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Updated successfully" });
  });
};

exports.deleteNav = (req, res) => {
  db.query('DELETE FROM nav_items WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Deleted successfully" });
  });
};

// --- រៀបចំការ Upload រូបភាព (ប្រើរួមគ្នា) ---
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// --- មុខងារសម្រាប់ Upload Banner ធម្មតា (Table: banners) ---
exports.uploadBanner = [
  upload.single('image'), 
  (req, res) => {
    if (!req.file) return res.status(400).json({ message: "មិនមានរូបភាព!" });
    const { title, link } = req.body;
    const image_path = req.file.filename;

    const sql = 'INSERT INTO banners (title, image_path, link) VALUES (?, ?, ?)';
    db.query(sql, [title, image_path, link], (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Upload Banner ជោគជ័យ!", id: result.insertId });
    });
  }
];

// --- មុខងារសម្រាប់ Upload Slider Banner (Table: slider_banners) ---
exports.uploadSliderBanner = [
  upload.single('image'), 
  (req, res) => {
    if (!req.file) return res.status(400).json({ message: "មិនមានរូបភាព!" });
    const { title, link } = req.body;
    const image_path = req.file.filename;

    const sql = 'INSERT INTO slider_banners (title, image_path, link) VALUES (?, ?, ?)';
    db.query(sql, [title, image_path, link], (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Upload Slider Banner ជោគជ័យ!", id: result.insertId });
    });
  }
];
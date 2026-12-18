const PageContent = require('../models/pageContentModel');
const path = require('path');
const fs = require('fs');

// ទាញយកទិន្នន័យតាម Menu
exports.getContentByMenu = (req, res) => {
  const menuId = req.params.menuId;
  PageContent.getByMenuId(menuId, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.length > 0 ? rows[0] : {});
  });
};

// រក្សាទុក ឬ កែប្រែទិន្នន័យ (គាំទ្រទាំង KH និង EN)
exports.saveContent = (req, res) => {
  const { menu_id, title, title_en, subtitle, subtitle_en, description, description_en } = req.body;
  
  // ទាញយករូបភាពថ្មី ឬ រក្សារូបភាពចាស់
  const image = req.file ? req.file.filename : req.body.image;

  const data = {
    menu_id,
    title,
    title_en: title_en || null,
    subtitle,
    subtitle_en: subtitle_en || null,
    description,
    description_en: description_en || null,
    image: image || null
  };

  PageContent.upsert(data, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'រក្សាទុកទិន្នន័យបានដោយជោគជ័យ!' });
  });
};
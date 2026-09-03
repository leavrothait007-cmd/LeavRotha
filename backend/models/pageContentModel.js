const db = require('../config/db');

const PageContent = {
  // ទាញយកតាម menu_id
  getByMenuId: (menuId, callback) => {
    const sql = 'SELECT * FROM page_contents WHERE menu_id = ?';
    db.query(sql, [menuId], callback);
  },

  // បង្កើត ឬ កែប្រែ (Upsert)
  upsert: (data, callback) => {
    const { menu_id, title, subtitle, description, image } = data;
    
    // ឆ្កឹះពិនិត្យមើលសិនថាតើមានទិន្នន័យស្រាប់ហើយឬยัง
    const checkSql = 'SELECT * FROM page_contents WHERE menu_id = ?';
    db.query(checkSql, [menu_id], (err, existing) => {
      if (err) return callback(err);

      if (existing.length > 0) {
        // Update
        const updateSql = 'UPDATE page_contents SET title = ?, subtitle = ?, description = ?, image = ? WHERE menu_id = ?';
        db.query(updateSql, [title, subtitle, description, image, menu_id], callback);
      } else {
        // Insert
        const insertSql = 'INSERT INTO page_contents (menu_id, title, subtitle, description, image) VALUES (?, ?, ?, ?, ?)';
        db.query(insertSql, [menu_id, title, subtitle, description, image], callback);
      }
    });
  }
};

module.exports = PageContent;
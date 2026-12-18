const db = require('../config/db');

const PageContent = {
  // ទាញយកតាម menu_id
  getByMenuId: (menuId, callback) => {
    const sql = 'SELECT * FROM page_contents WHERE menu_id = ?';
    db.query(sql, [menuId], callback);
  },

  // បង្កើត ឬ កែប្រែ (Upsert) ជាមួយភាសា KH & EN
  upsert: (data, callback) => {
    const { menu_id, title, title_en, subtitle, subtitle_en, description, description_en, image } = data;
    
    // ឆ្កឹះពិនិត្យមើលសិនថាតើមានទិន្នន័យស្រាប់ហើយឬยัง
    const checkSql = 'SELECT * FROM page_contents WHERE menu_id = ?';
    db.query(checkSql, [menu_id], (err, existing) => {
      if (err) return callback(err);

      if (existing.length > 0) {
        // Update (រួមបញ្ចូល Fields ភាសាអង់គ្លេស)
        const updateSql = `
          UPDATE page_contents 
          SET title = ?, title_en = ?, subtitle = ?, subtitle_en = ?, description = ?, description_en = ?, image = ? 
          WHERE menu_id = ?
        `;
        db.query(updateSql, [title, title_en, subtitle, subtitle_en, description, description_en, image, menu_id], callback);
      } else {
        // Insert (រួមបញ្ចូល Fields ភាសាអង់គ្លេស)
        const insertSql = `
          INSERT INTO page_contents (menu_id, title, title_en, subtitle, subtitle_en, description, description_en, image) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        db.query(insertSql, [menu_id, title, title_en, subtitle, subtitle_en, description, description_en, image], callback);
      }
    });
  }
};

module.exports = PageContent;
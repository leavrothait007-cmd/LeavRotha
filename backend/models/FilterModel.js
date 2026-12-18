const db = require('../config/db');

// បង្កើតតារាង filters (បើមិនទាន់មាន) និងបន្ថែមជួរ replace_interval (បើមិនទាន់មាន)
// ដោយស្វ័យប្រវត្តិពេល server ចាប់ផ្តើម ដូច្នេះមិនបាច់រត់ SQL ដោយដៃ
// មិត្តរបស់អ្នកដែលរត់ project ក្នុងកុំព្យូទ័រគាត់ ក៏ទទួលបានតារាងដូចគ្នា
const ensureSchema = () => {
  const createSql = `
    CREATE TABLE IF NOT EXISTS filters (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      origin VARCHAR(100) NULL,
      image_url VARCHAR(255) NULL,
      description TEXT NULL,
      price DECIMAL(10,2) NULL DEFAULT 0,
      replace_interval VARCHAR(50) NULL
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `;

  db.query(createSql, (err) => {
    if (err) return console.error('filters: cannot ensure table:', err.message);

    db.query("SHOW COLUMNS FROM filters LIKE 'replace_interval'", (err2, rows) => {
      if (err2) return console.error('filters: cannot check columns:', err2.message);
      if (rows.length === 0) {
        db.query(
          'ALTER TABLE filters ADD COLUMN replace_interval VARCHAR(50) NULL',
          (err3) => {
            if (err3) console.error('filters: cannot add replace_interval:', err3.message);
            else console.log('filters: added column replace_interval');
          }
        );
      }
    });
  });
};

ensureSchema();

module.exports = {
  // ទាញយកតំរងទាំងអស់
  getAll: (callback) => db.query('SELECT * FROM filters ORDER BY id ASC', callback),

  // ទាញយកតំរងមួយតាម ID
  getById: (id, callback) => {
    db.query('SELECT * FROM filters WHERE id = ?', [id], (err, results) => {
      callback(err, results ? results[0] : undefined);
    });
  },

  // បង្កើតតំរងថ្មី
  create: (data, callback) => {
    const sql = `
      INSERT INTO filters (name, origin, description, price, replace_interval, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.query(
      sql,
      [data.name, data.origin, data.description, data.price, data.replace_interval, data.image_url],
      callback
    );
  },

  // កែប្រែតំរង
  update: (id, data, callback) => {
    const sql = `
      UPDATE filters
      SET name = ?, origin = ?, description = ?, price = ?, replace_interval = ?, image_url = ?
      WHERE id = ?
    `;
    db.query(
      sql,
      [data.name, data.origin, data.description, data.price, data.replace_interval, data.image_url, id],
      callback
    );
  },

  // លុបតំរង
  delete: (id, callback) => db.query('DELETE FROM filters WHERE id = ?', [id], callback),
};
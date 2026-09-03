const db = require('../config/db');

module.exports = {
  // ទាញយកផលិតផលទាំងអស់
  getAll: (callback) => db.query("SELECT * FROM products", callback),

  // ទាញយកផលិតផលតាម ID (បានបន្ថែមថ្មីសម្រាប់ជំនួយដល់ការលុបរូបភាពចាស់)
  getById: (id, callback) => {
    const sql = "SELECT * FROM products WHERE id = ?";
    db.query(sql, [id], (err, results) => {
      callback(err, results[0]);
    });
  },

  // បង្កើតផលិតផលថ្មី
  create: (data, callback) => {
    const sql = "INSERT INTO products (name, price, category, image_url) VALUES (?, ?, ?, ?)";
    db.query(sql, [data.name, data.price, data.category, data.image_url], callback);
  },

  // កែប្រែផលិតផល (Update)
  update: (id, data, callback) => {
    const sql = "UPDATE products SET name = ?, price = ?, category = ?, image_url = ? WHERE id = ?";
    db.query(sql, [data.name, data.price, data.category, data.image_url, id], callback);
  },

  // លុបផលិតផល (Delete)
  delete: (id, callback) => {
    const sql = "DELETE FROM products WHERE id = ?";
    db.query(sql, [id], callback);
  }
};
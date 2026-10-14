const db = require('../config/db');

module.exports = {
  // ទាញយកផលិតផលទាំងអស់
  getAll: (callback) => db.query("SELECT * FROM products", callback),

  // ទាញយកផលិតផលតាម ID (រួមទាំង Detail ផងបើមាន Table  छुट्टេដាច់ដោយឡែក ឬទាញយកធម្មតា)
  getById: (id, callback) => {
    const sql = `
      SELECT 
        p.*, 
        pd.full_description, 
        pd.specifications, 
        pd.warranty_info 
      FROM products p 
      LEFT JOIN product_details pd ON p.id = pd.product_id 
      WHERE p.id = ?
    `;
    db.query(sql, [id], (err, results) => {
      callback(err, results[0]);
    });
  },

  // បង្កើតផលិតផលថ្មី (រួមទាំង Product Detail)
  create: (data, callback) => {
    // ជំហានទី ១: បញ្ចូលទិន្នន័យចូល Table products មុន
    const productSql = "INSERT INTO products (name, price, category, image_url) VALUES (?, ?, ?, ?)";
    db.query(productSql, [data.name, data.price, data.category, data.image_url], (err, result) => {
      if (err) return callback(err, null);

      const productId = result.insertId;

      // ជំហានទី ២: បញ្ចូលទិន្នន័យចូល Table product_details (ប្រសិនបើមានផ្ញើមក)
      if (data.full_description || data.specifications || data.warranty_info) {
        const detailSql = "INSERT INTO product_details (product_id, full_description, specifications, warranty_info) VALUES (?, ?, ?, ?)";
        const specsJson = typeof data.specifications === 'object' ? JSON.stringify(data.specifications) : data.specifications;
        
        db.query(detailSql, [productId, data.full_description, specsJson, data.warranty_info], (detailErr) => {
          callback(detailErr, result);
        });
      } else {
        callback(null, result);
      }
    });
  },

  // កែប្រែផលិតផល (Update ទាំង products និង product_details)
  update: (id, data, callback) => {
    const productSql = "UPDATE products SET name = ?, price = ?, category = ?, image_url = ? WHERE id = ?";
    db.query(productSql, [data.name, data.price, data.category, data.image_url, id], (err, result) => {
      if (err) return callback(err, null);

      // ពិនិត្យនិង Update Product Details បន្ថែម
      const detailSql = `
        INSERT INTO product_details (product_id, full_description, specifications, warranty_info) 
        VALUES (?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
        full_description = VALUES(full_description), 
        specifications = VALUES(specifications), 
        warranty_info = VALUES(warranty_info)
      `;
      const specsJson = typeof data.specifications === 'object' ? JSON.stringify(data.specifications) : data.specifications;

      db.query(detailSql, [id, data.full_description, specsJson, data.warranty_info], (detailErr) => {
        callback(detailErr, result);
      });
    });
  },

  // លុបផលិតផល (Cascade នឹងលុប detail ស្វ័យប្រវត្តាបើផ្អែកលើ Foreign Key)
  delete: (id, callback) => {
    const sql = "DELETE FROM products WHERE id = ?";
    db.query(sql, [id], callback);
  }
};
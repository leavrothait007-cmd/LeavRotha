const db = require('../config/db');

const MasterList = {
  getAll: (callback) => {
    db.query('SELECT * FROM master_customers', callback);
  },

  create: (data, callback) => {
    const query = `
      INSERT INTO master_customers 
      (category_type, installed_date, customer_name, phone, address, home_building, street, village, sangkat, khan, hc, cs_pic, product_type, color, period, remark) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.category_type || null,
      data.installed_date || null,
      data.customer_name || null,
      data.phone || null,
      data.address || null,
      data.home_building || null,
      data.street || null,
      data.village || null,
      data.sangkat || null,
      data.khan || null,
      data.hc || null,
      data.cs_pic || null,
      data.product_type || null,
      data.color || null,
      data.period || null,
      data.remark || null
    ];
    db.query(query, values, callback);
  },

  update: (id, data, callback) => {
    const query = `
      UPDATE master_customers SET 
      category_type = ?, installed_date = ?, customer_name = ?, phone = ?, address = ?, 
      home_building = ?, street = ?, village = ?, sangkat = ?, khan = ?, 
      hc = ?, cs_pic = ?, product_type = ?, color = ?, period = ?, remark = ? 
      WHERE id = ?
    `;
    const values = [
      data.category_type, data.installed_date, data.customer_name, data.phone, data.address,
      data.home_building, data.street, data.village, data.sangkat, data.khan,
      data.hc, data.cs_pic, data.product_type, data.color, data.period, data.remark,
      id
    ];
    db.query(query, values, callback);
  },

  delete: (id, callback) => {
    db.query('DELETE FROM master_customers WHERE id = ?', [id], callback);
  }
};

module.exports = MasterList;
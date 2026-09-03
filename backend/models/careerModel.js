const db = require('../config/db');
module.exports = {
  getAll: (callback) => db.query("SELECT * FROM careers", callback),
  create: (data, callback) => {
    const sql = "INSERT INTO careers (title, department, description, salary_range) VALUES (?, ?, ?, ?)";
    db.query(sql, [data.title, data.department, data.description, data.salary_range], callback);
  }
};
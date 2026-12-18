// backend/config/dbPool.js
// Pool แบบ promise សម្រាប់ Stock (ត្រូវការ transaction)
// មិនប៉ះពាល់ db.js ចាស់ ដែល model ផ្សេងៗកំពុងប្រើ
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'campure_db', // ត្រូវតែដូចក្នុង db.js
  port: 3307,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

module.exports = pool;
const mysql = require('mysql2');

// បង្កើតការតភ្ជាប់ទៅកាន់ Database
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',    
  database: 'campure_db',
  port: 3307         
});

// ធ្វើការតភ្ជាប់
connection.connect((err) => {
  if (err) {
    console.error('❌ កំហុសក្នុងការតភ្ជាប់ Database:', err.message);
    return;
  }
  console.log('✅ បានតភ្ជាប់ទៅកាន់ MySQL Database ដោយជោគជ័យ!');
});

module.exports = connection;
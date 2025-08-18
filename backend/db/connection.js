const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '12345678',      
  database: 'attendance_system'
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ MySQL connected");
});

module.exports = db;

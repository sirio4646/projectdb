const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'db',
  user: 'root',
  password: '123456',
  database: 'projectdb',
  connectionLimit: 10,
});

module.exports = pool;
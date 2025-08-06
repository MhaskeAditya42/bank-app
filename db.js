
const mysql = require('mysql2/promise');



const pool= mysql.createPool({
  host: 'localhost',
  user: 'root',       // Replace with your username
  password: 'n3u3da!', // Replace with your password
  database: 'banking_app',
  waitForConnections:true,
  connectionLimit:10,
  queueLimit:0,
  
})
module.exports= pool;


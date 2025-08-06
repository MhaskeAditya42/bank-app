const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const pool = require('./db'); // put DB pool in a separate file for clarity

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

function generateAccountNumber() {
  return "ACC" + Math.floor(10000000000 + Math.random() * 90000000000);
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/customers', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'customers.html'));
});

app.get('/api/customers', async (req, res) => {
  try {
    const [results] = await pool.query("SELECT * FROM customers");
    res.json({ success: true, data: results });
  } catch (err) {
    console.error("Error fetching customers:", err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});

app.post('/api/customers', async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    mobileNumber,
    address,
    openingBalance,
    accountType
  } = req.body;

  if (!firstName || !lastName || !email || !mobileNumber || !address || !openingBalance || !accountType) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required'
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email format' });
  }

  const mobileRegex = /^[0-9]{10}$/;
  if (!mobileRegex.test(mobileNumber)) {
    return res.status(400).json({ success: false, message: 'Invalid mobile number format' });
  }

  if (isNaN(openingBalance) || parseFloat(openingBalance) < 0) {
    return res.status(400).json({ success: false, message: 'Invalid opening balance' });
  }

  const accountNumber = generateAccountNumber();

  const query = `
    INSERT INTO customers 
    (first_name, last_name, email, mobile_number, address, account_number, opening_balance, account_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    const [result] = await pool.query(query, [
      firstName,
      lastName,
      email,
      mobileNumber,
      address,
      accountNumber,
      parseFloat(openingBalance),
      accountType
    ]);
    res.json({
      success: true,
      message: 'Customer account created successfully!',
      accountNumber: accountNumber,
      customerId: result.insertId
    });
  } catch (err) {
    console.error('Database error:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email address already exists' });
    }
    res.status(500).json({ success: false, message: 'Database error occurred' });
  }
});

module.exports = app;

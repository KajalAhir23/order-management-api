const express = require('express');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(express.json());

// api check 
app.get('/myapi', (req, res) => {
  res.status(200).json({ success: true, message: 'Order Management API is running' });
});

app.use('/api/orders', orderRoutes);

module.exports = app;
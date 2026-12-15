const express = require('express');
const app = express();
app.use(express.json());

app.get('/myapi', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running' });
});

module.exports = app;
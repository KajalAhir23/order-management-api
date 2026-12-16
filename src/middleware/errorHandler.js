// route does not match
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
};

// error found in app
const errorHandler = (err, req, res, next) => {
  console.log(err.message);

  // wrong JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON' });
  }

  // required field missing etc.
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // wrong ID format
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID' });
  }

  // Duplicate value
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate value' });
  }

  // unexpected error
  res.status(500).json({ success: false, message: 'Something went wrong on the server' });
};

module.exports = { notFound, errorHandler };
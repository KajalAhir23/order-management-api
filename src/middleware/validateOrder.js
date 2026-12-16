const { body, param, validationResult } = require('express-validator');
const { ORDER_STATUSES } = require('../utils/orderStatus');

const handleValidationErrors = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((e) => ({
    field: e.path || e.param,
    message: e.msg,
  }));

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
};

const validateCreateOrder = [
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required'),

  body('items')
    .isArray({ min: 1 })
    .withMessage('Items must be an array with at least one item'),

  body('items.*.productName')
    .trim()
    .notEmpty()
    .withMessage('Product name is required for every item'),

  body('items.*.price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a number and cannot be negative')
    .toFloat(),

  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a whole number of at least 1')
    .toInt(),

  handleValidationErrors,
];

const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid order ID'),
  handleValidationErrors,
];

// Update 
const validateUpdateOrder = [
  body('customerName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Customer name cannot be empty'),

  body('items')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Items must be an array with at least one item'),

  body('items.*.productName')
    .trim()
    .notEmpty()
    .withMessage('Product name is required for every item'),

  body('items.*.price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a number and cannot be negative')
    .toFloat(),

  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a whole number of at least 1')
    .toInt(),

  handleValidationErrors,
];
// Status update ke liye: status zaroori hai aur 5 allowed values mein se ek hona chahiye
const validateStatusUpdate = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .bail()
    .isIn(ORDER_STATUSES)
    .withMessage(`Status must be one of: ${ORDER_STATUSES.join(', ')}`),

  handleValidationErrors,
];
module.exports = { validateCreateOrder, validateUpdateOrder, validateObjectId, validateStatusUpdate };
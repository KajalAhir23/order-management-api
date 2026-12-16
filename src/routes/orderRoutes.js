const express = require('express');
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
} = require('../controllers/orderController');
const {
  validateCreateOrder,
  validateUpdateOrder,
  validateObjectId,
} = require('../middleware/validateOrder');

const router = express.Router();

router.post('/', validateCreateOrder, createOrder);
router.get('/', getAllOrders);
router.get('/:id', validateObjectId, getOrderById);
router.put('/:id', validateObjectId, validateUpdateOrder, updateOrder);

module.exports = router;
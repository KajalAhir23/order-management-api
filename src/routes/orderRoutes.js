const express = require('express');
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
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
router.delete('/:id', validateObjectId, deleteOrder);

module.exports = router;
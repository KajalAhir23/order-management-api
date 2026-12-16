const express = require('express');
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const {
  validateCreateOrder,
  validateUpdateOrder,
  validateStatusUpdate,
  validateObjectId,
  validateOrderFilters,
} = require('../middleware/validateOrder');

const router = express.Router();

router.post('/', validateCreateOrder, createOrder);
router.get('/', validateOrderFilters, getAllOrders);
router.get('/:id', validateObjectId, getOrderById);
router.put('/:id', validateObjectId, validateUpdateOrder, updateOrder);
router.patch('/:id/status', validateObjectId, validateStatusUpdate, updateOrderStatus);
router.delete('/:id', validateObjectId, deleteOrder);

module.exports = router;
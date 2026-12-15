const Order = require('../models/Order');
const calculateTotal = require('../utils/calculateTotal');
const generateOrderNumber = require('../utils/generateOrderNumber');

// POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { customerName, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must have at least one item',
      });
    }

    const totalAmount = calculateTotal(items);
    const orderNumber = await generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      customerName,
      items,
      totalAmount,
    });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate order number, please try again',
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { createOrder };
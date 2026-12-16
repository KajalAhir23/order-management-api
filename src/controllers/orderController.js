const mongoose = require('mongoose');
const Order = require('../models/Order');
const calculateTotal = require('../utils/calculateTotal');
const generateOrderNumber = require('../utils/generateOrderNumber');
const {
  isFinalStatus,
  isValidTransition,
  STATUS_TRANSITIONS,
} = require('../utils/orderStatus');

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

// GET /api/orders
// GET /api/orders?status=Pending&startDate=2026-12-15&endDate=2026-12-16
const getAllOrders = async (req, res, next) => {
  try {
    const { status, startDate, endDate } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (startDate || endDate) {
      filter.orderDate = {};

      if (startDate) {
        filter.orderDate.$gte = new Date(startDate);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setUTCHours(23, 59, 59, 999);
        filter.orderDate.$lte = end;
      }
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID',
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// PUT /api/orders/:id
const updateOrder = async (req, res, next) => {
  try {
    const { customerName, items } = req.body;

    if (customerName === undefined && items === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Provide customerName or items to update',
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Delivered ya Cancelled order change nahi hoga
    if (isFinalStatus(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot modify an order that is ${order.status}`,
      });
    }

    if (customerName !== undefined) {
      order.customerName = customerName;
    }

    if (items !== undefined) {
      order.items = items;
      order.totalAmount = calculateTotal(items);
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
// DELETE /api/orders/:id
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Delivered ya Cancelled order delete nahi hoga
    if (isFinalStatus(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete an order that is ${order.status}`,
      });
    }

    await order.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
      data: { orderNumber: order.orderNumber },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Delivered ya Cancelled order ka status kabhi nahi badlega
    if (isFinalStatus(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order is already ${order.status}, its status cannot be changed`,
      });
    }

    // Sirf allowed transition chalega
    if (!isValidTransition(order.status, status)) {
      const allowed = STATUS_TRANSITIONS[order.status].join(', ');
      return res.status(400).json({
        success: false,
        message: `Invalid status change from ${order.status} to ${status}. Allowed: ${allowed}`,
      });
    }

    order.status = status;
    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
module.exports = { createOrder, getAllOrders, getOrderById, updateOrder, deleteOrder, updateOrderStatus };
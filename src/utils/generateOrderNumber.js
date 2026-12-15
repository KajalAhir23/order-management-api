const crypto = require('crypto');
const Order = require('../models/Order');

const generateOrderNumber = async () => {
  const now = new Date();
  const datePart =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');

  for (let attempt = 0; attempt < 5; attempt++) {
    const randomPart = String(crypto.randomInt(0, 10000)).padStart(4, '0');
    const orderNumber = `ORD-${datePart}-${randomPart}`;

    const exists = await Order.exists({ orderNumber });
    if (!exists) return orderNumber;
  }

  throw new Error('Could not generate a unique order number, please try again');
};

module.exports = generateOrderNumber;
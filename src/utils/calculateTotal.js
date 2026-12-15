const calculateTotal = (items) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
};

module.exports = calculateTotal;
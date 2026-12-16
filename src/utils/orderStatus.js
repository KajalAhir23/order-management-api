const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const STATUS_TRANSITIONS = {
    Pending: ['Confirmed', 'Cancelled'],
    Confirmed: ['Shipped', 'Cancelled'],
    Shipped: ['Delivered'],
    Delivered: [],
    Cancelled: [],
};

const FINAL_STATUSES = ['Delivered', 'Cancelled'];

const isValidTransition = (currentStatus, newStatus) => {
    const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
    return allowedTransitions.includes(newStatus);
};

const isFinalStatus = (status) => {
    return FINAL_STATUSES.includes(status);
}

module.exports = { ORDER_STATUSES, STATUS_TRANSITIONS, FINAL_STATUSES, isValidTransition, isFinalStatus };

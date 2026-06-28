export const ORDER_STATUS = {
  PENDING: 'pending',
  PREPARING: 'preparing',
  READY: 'ready',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  preparing: 'Preparing',
  ready: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const ADMIN_STATUS_ACTIONS = {
  pending: { next: 'preparing', label: 'Start Preparing' },
  preparing: { next: 'ready', label: 'Mark Ready' },
  ready: { next: 'completed', label: 'Complete Order' },
};

export const ORDER_STATUS_FLOW = [
  { key: 'pending', label: 'New Order', description: 'Review items and start preparation.' },
  { key: 'preparing', label: 'Preparing', description: 'Barista is making the order.' },
  { key: 'ready', label: 'Ready', description: 'Notify customer for pickup.' },
  { key: 'completed', label: 'Done', description: 'Order has been picked up.' },
];

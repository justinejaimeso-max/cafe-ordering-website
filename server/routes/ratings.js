import { Router } from 'express';
import { getOrders, saveOrders } from '../db.js';
import { requireCustomer } from '../middleware/auth.js';

const router = Router();

router.get('/', (_req, res) => {
  const ratedOrders = getOrders().filter((o) => o.rating >= 1 && o.rating <= 5);
  const count = ratedOrders.length;
  const average = count
    ? ratedOrders.reduce((sum, order) => sum + order.rating, 0) / count
    : 0;

  res.json({
    success: true,
    average: Math.round(average * 10) / 10,
    count,
  });
});

router.post('/', requireCustomer, (req, res) => {
  const orderId = req.body.orderId;
  const rating = Number(req.body.rating);

  if (!orderId) {
    return res.status(400).json({ success: false, error: 'Order ID is required.' });
  }

  if (!rating || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
    return res.status(400).json({ success: false, error: 'Please select a rating from 1 to 5 stars.' });
  }

  const orders = getOrders();
  const index = orders.findIndex((o) => o.id === orderId);

  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Order not found.' });
  }

  const order = orders[index];

  if (order.customerId !== req.user.id) {
    return res.status(403).json({ success: false, error: 'Access denied.' });
  }

  if (order.status !== 'completed') {
    return res.status(400).json({
      success: false,
      error: 'You can only rate orders after they are completed.',
    });
  }

  orders[index] = {
    ...order,
    rating,
    ratedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  saveOrders(orders);
  res.json({ success: true, order: orders[index] });
});

export default router;

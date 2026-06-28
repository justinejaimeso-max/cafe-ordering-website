import { Router } from 'express';
import {
  getOrderById,
  getOrders,
  mergeOrders,
  saveOrders,
} from '../db.js';
import { requireAdmin, requireAuth, requireCustomer } from '../middleware/auth.js';

const router = Router();

const VALID_STATUSES = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];

router.post('/migrate', (req, res) => {
  const { orders } = req.body;
  if (!Array.isArray(orders)) {
    return res.status(400).json({ success: false, error: 'Invalid orders data.' });
  }
  const merged = mergeOrders(orders);
  res.json({ success: true, count: merged.length });
});

router.post('/', requireCustomer, (req, res) => {
  const { items, notes } = req.body;
  const total = Number(req.body.total);
  const customer = req.user;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, error: 'Cart is empty.' });
  }

  if (!total || total <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid order total.' });
  }

  const order = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    customerPhone: customer.phone || '',
    items: items.map(({ id, name, price, priceNum, quantity }) => ({
      id,
      name,
      price,
      priceNum,
      quantity,
    })),
    notes: (notes || '').trim(),
    total,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const orders = getOrders();
  saveOrders([order, ...orders]);

  res.status(201).json({ success: true, order });
});

router.get('/my', requireCustomer, (req, res) => {
  const orders = getOrders()
    .filter((o) => o.customerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, orders });
});

router.get('/', requireAdmin, (req, res) => {
  const { status } = req.query;
  let orders = getOrders().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (status && status !== 'all' && status !== 'active') {
    orders = orders.filter((o) => o.status === status);
  } else if (status === 'active') {
    orders = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled');
  }

  res.json({ success: true, orders });
});

router.get('/:id', requireAuth, (req, res) => {
  const order = getOrderById(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found.' });
  }

  if (req.user.role !== 'admin' && order.customerId !== req.user.id) {
    return res.status(403).json({ success: false, error: 'Access denied.' });
  }

  res.json({ success: true, order });
});

router.patch('/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid status.' });
  }

  const orders = getOrders();
  const index = orders.findIndex((o) => o.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Order not found.' });
  }

  orders[index] = {
    ...orders[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  saveOrders(orders);
  res.json({ success: true, order: orders[index] });
});

export default router;

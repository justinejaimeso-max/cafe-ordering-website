import { Router } from 'express';
import { getCustomers, getOrders, getUserById, sanitizeUser } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/me', requireAuth, (req, res) => {
  const orders = getOrders().filter((o) => o.customerId === req.user.id);
  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  res.json({
    success: true,
    customer: sanitizeUser(req.user),
    stats: {
      totalOrders: orders.length,
      totalSpent,
      activeOrders: orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length,
    },
  });
});

router.get('/', requireAdmin, (req, res) => {
  const customers = getCustomers();
  const orders = getOrders();

  const list = customers.map((customer) => {
    const customerOrders = orders.filter((o) => o.customerId === customer.id);
    return {
      ...sanitizeUser(customer),
      orderCount: customerOrders.length,
      totalSpent: customerOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
      lastOrderAt: customerOrders[0]?.createdAt || null,
    };
  });

  list.sort((a, b) => new Date(b.lastOrderAt || 0) - new Date(a.lastOrderAt || 0));

  res.json({ success: true, customers: list });
});

router.get('/:id', requireAdmin, (req, res) => {
  const customer = getUserById(req.params.id);

  if (!customer || customer.role !== 'customer') {
    return res.status(404).json({ success: false, error: 'Customer not found.' });
  }

  const orders = getOrders()
    .filter((o) => o.customerId === customer.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({
    success: true,
    customer: sanitizeUser(customer),
    orders,
    stats: {
      totalOrders: orders.length,
      totalSpent: orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    },
  });
});

export default router;

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import customerRoutes from './routes/customers.js';
import productRoutes from './routes/products.js';
import ratingRoutes from './routes/ratings.js';
import { isEmailConfigured } from './services/emailService.js';
import { isSmsConfigured } from './services/smsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    version: '2.0',
    routes: ['auth', 'orders', 'customers', 'products', 'ratings'],
    email: isEmailConfigured(),
    sms: isSmsConfigured(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/ratings', ratingRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: 'API route not found.' });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log(`Network access: http://<your-ip>:${PORT}`);
  console.log(`Routes: /api/auth, /api/orders, /api/customers, /api/products, /api/ratings`);
  console.log(`Email service: ${isEmailConfigured() ? 'ready' : 'NOT configured'}`);
  console.log(`SMS service:   ${isSmsConfigured() ? 'ready' : 'NOT configured'}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the old server and run npm run dev again.`);
  } else {
    console.error('Server error:', err.message);
  }
  process.exit(1);
});

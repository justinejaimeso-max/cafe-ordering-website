import { Router } from 'express';
import { addProduct, getProducts } from '../db.js';
import { VALID_CATEGORIES } from '../data/defaultProducts.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadProductImage } from '../middleware/upload.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ success: true, products: getProducts() });
});

router.post('/', requireAdmin, (req, res, next) => {
  uploadProductImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        error: err.message || 'Failed to upload image.',
      });
    }
    next();
  });
}, (req, res) => {
  const { name, category, price, description, alt } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ success: false, error: 'Product name is required.' });
  }

  if (!category) {
    return res.status(400).json({ success: false, error: 'Category is required.' });
  }

  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ success: false, error: 'Invalid category.' });
  }

  const priceNum = Number(price);
  if (!priceNum || priceNum <= 0) {
    return res.status(400).json({ success: false, error: 'Enter a valid price greater than zero.' });
  }

  if (!description?.trim()) {
    return res.status(400).json({ success: false, error: 'Description is required.' });
  }

  if (!req.file) {
    return res.status(400).json({ success: false, error: 'Product photo is required.' });
  }

  const image = `/uploads/products/${req.file.filename}`;

  const product = addProduct({
    name: name.trim(),
    category,
    price: priceNum,
    description: description.trim(),
    image,
    alt: (alt || name).trim(),
  });

  res.status(201).json({ success: true, product });
});

export default router;

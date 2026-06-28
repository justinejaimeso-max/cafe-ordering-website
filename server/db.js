import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_PRODUCTS } from './data/defaultProducts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const TOKENS_FILE = path.join(DATA_DIR, 'reset-tokens.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');

function readJson(file, fallback) {
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
}

export function getUsers() {
  return readJson(USERS_FILE, []);
}

export function saveUsers(users) {
  writeJson(USERS_FILE, users);
}

export function getResetTokens() {
  return readJson(TOKENS_FILE, []);
}

export function saveResetTokens(tokens) {
  writeJson(TOKENS_FILE, tokens);
}

export function normalizePhone(phone) {
  return phone.replace(/\D/g, '');
}

export function findUserByContact(users, contact, method) {
  if (method === 'email') {
    return users.find((u) => u.email.toLowerCase() === contact.toLowerCase().trim());
  }
  const normalized = normalizePhone(contact);
  return users.find((u) => u.phone && normalizePhone(u.phone) === normalized);
}

export function mergeUsers(incomingUsers) {
  const existing = getUsers();
  const merged = [...existing];

  for (const user of incomingUsers) {
    if (!user?.email) continue;
    const email = user.email.toLowerCase().trim();
    const index = merged.findIndex((u) => u.email.toLowerCase() === email);
    if (index === -1) {
      merged.push(user);
    }
  }

  saveUsers(merged);
  return merged;
}

export function getOrders() {
  return readJson(ORDERS_FILE, []);
}

export function saveOrders(orders) {
  writeJson(ORDERS_FILE, orders);
}

export function getOrderById(id) {
  return getOrders().find((o) => o.id === id);
}

export function getSessions() {
  return readJson(SESSIONS_FILE, {});
}

export function saveSessions(sessions) {
  writeJson(SESSIONS_FILE, sessions);
}

export function getUserById(id) {
  return getUsers().find((u) => u.id === id);
}

export function getCustomers() {
  return getUsers().filter((u) => u.role === 'customer');
}

export function mergeOrders(incomingOrders) {
  if (!Array.isArray(incomingOrders) || incomingOrders.length === 0) return getOrders();

  const existing = getOrders();
  const existingIds = new Set(existing.map((o) => o.id));
  const merged = [...existing];

  for (const order of incomingOrders) {
    if (!order?.id || existingIds.has(order.id)) continue;
    merged.unshift(order);
    existingIds.add(order.id);
  }

  saveOrders(merged);
  return merged;
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

function ensureProductsFile() {
  if (!fs.existsSync(PRODUCTS_FILE)) {
    writeJson(PRODUCTS_FILE, DEFAULT_PRODUCTS);
  }
}

export function getProducts() {
  ensureProductsFile();
  return readJson(PRODUCTS_FILE, DEFAULT_PRODUCTS);
}

export function saveProducts(products) {
  writeJson(PRODUCTS_FILE, products);
}

export function addProduct({ name, category, price, description, image, alt }) {
  const products = getProducts();
  const nextId = products.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  const product = {
    id: nextId,
    category,
    name,
    price: `₱${Math.round(price).toLocaleString('en-PH')}`,
    description,
    image,
    alt,
  };

  products.push(product);
  saveProducts(products);
  return product;
}

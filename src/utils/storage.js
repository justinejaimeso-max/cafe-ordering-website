const USERS_KEY = 'brew_users';
const SESSION_KEY = 'brew_session';
const ORDERS_KEY = 'brew_orders';
const REMEMBER_KEY = 'brew_remember';

const DEFAULT_ADMIN = {
  id: 'admin-1',
  name: 'Shop Admin',
  email: 'admin@brewandbloom.com',
  password: 'admin123',
  phone: '+639171234567',
  role: 'admin',
};

export function loadUsers() {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    const users = [DEFAULT_ADMIN];
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return users;
  }
  return JSON.parse(stored);
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function loadSession() {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  const data = JSON.parse(stored);
  return data.user || data;
}

export function loadToken() {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  const data = JSON.parse(stored);
  return data.token || null;
}

export function saveSession(user, token = null) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function loadLocalOrders() {
  const stored = localStorage.getItem(ORDERS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function loadRememberedAccount() {
  const stored = localStorage.getItem(REMEMBER_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function saveRememberedAccount(account) {
  if (account) {
    localStorage.setItem(REMEMBER_KEY, JSON.stringify(account));
  } else {
    localStorage.removeItem(REMEMBER_KEY);
  }
}

export function maskEmail(email) {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}${'*'.repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

export function maskPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return phone;
  return `${phone.slice(0, Math.min(4, phone.length))} *** ${digits.slice(-4)}`;
}

export { DEFAULT_ADMIN };

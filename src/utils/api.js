import { loadToken } from './storage';
import { API_BASE } from './config';

function getAuthHeaders() {
  const token = loadToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function request(path, options = {}) {
  try {
    const isFormData = options.body instanceof FormData;
    const headers = isFormData
      ? (() => {
          const token = loadToken();
          const h = { ...options.headers };
          if (token) h.Authorization = `Bearer ${token}`;
          return h;
        })()
      : { ...getAuthHeaders(), ...options.headers };

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error:
            data.error ||
            'API not found. Restart the app with npm run dev so the backend server starts.',
        };
      }

      if (response.status === 401) {
        return {
          success: false,
          error: data.error || 'Session expired. Please sign in again.',
          unauthorized: true,
        };
      }

      return { success: false, error: data.error || 'Something went wrong. Please try again.' };
    }

    return { success: true, ...data };
  } catch {
    return {
      success: false,
      error: 'Cannot connect to server. Make sure the API is running and VITE_API_URL is set correctly.',
    };
  }
}

export const api = {
  health: () => request('/health'),

  migrateUsers: (users) =>
    request('/auth/migrate', { method: 'POST', body: JSON.stringify({ users }) }),

  migrateOrders: (orders) =>
    request('/orders/migrate', { method: 'POST', body: JSON.stringify({ orders }) }),

  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  me: () => request('/auth/me'),

  register: (name, email, password, phone) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone }),
    }),

  forgotPassword: (email) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email, code, newPassword) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    }),

  placeOrder: (items, notes, total) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify({ items, notes, total: Number(total) }),
    }),

  getMyOrders: () => request('/orders/my'),

  getAllOrders: (status) => {
    const query = status ? `?status=${status}` : '';
    return request(`/orders${query}`);
  },

  updateOrderStatus: (orderId, status) =>
    request(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getCustomers: () => request('/customers'),

  getCustomer: (id) => request(`/customers/${id}`),

  getMyProfile: () => request('/customers/me'),

  getProducts: () => request('/products'),

  addProduct: (formData) =>
    request('/products', {
      method: 'POST',
      body: formData,
    }),

  getRatingSummary: () => request('/ratings'),

  rateOrder: (orderId, rating) =>
    request('/ratings', {
      method: 'POST',
      body: JSON.stringify({ orderId, rating }),
    }),
};

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Package, RefreshCw, ExternalLink, LogOut, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMenu } from '../context/MenuContext';
import { useOrders } from '../context/OrderContext';
import { useLogout } from '../hooks/useLogout';
import { useIsMobile } from '../hooks/useIsMobile';
import Logo from '../components/Logo';
import { menuCategories } from '../data/menuData';
import {
  ADMIN_STATUS_ACTIONS,
  ORDER_STATUS,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
} from '../data/orderStatus';
import { formatDate, formatPrice } from '../utils/format';
import { resolveMediaUrl } from '../utils/config';

export default function AdminDashboard() {
  const { user } = useAuth();
  const logout = useLogout();
  const { orders, customers, loading, updateOrderStatus, refreshOrders } = useOrders();
  const { products, loading: productsLoading, addProduct, refreshProducts } = useMenu();
  const isMobile = useIsMobile();
  const [view, setView] = useState('orders');
  const [filter, setFilter] = useState('active');
  const [updatingId, setUpdatingId] = useState(null);

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'coffee',
    price: '',
    description: '',
    alt: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [productError, setProductError] = useState('');
  const [productSuccess, setProductSuccess] = useState('');
  const [addingProduct, setAddingProduct] = useState(false);

  const filteredOrders = orders.filter((order) => {
    if (filter === 'active') {
      return order.status !== ORDER_STATUS.COMPLETED && order.status !== ORDER_STATUS.CANCELLED;
    }
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const stats = {
    pending: orders.filter((o) => o.status === ORDER_STATUS.PENDING).length,
    preparing: orders.filter((o) => o.status === ORDER_STATUS.PREPARING).length,
    ready: orders.filter((o) => o.status === ORDER_STATUS.READY).length,
    today: orders.filter((o) => {
      const today = new Date().toDateString();
      return new Date(o.createdAt).toDateString() === today;
    }).length,
  };

  const handleStatusUpdate = async (orderId, status) => {
    setUpdatingId(orderId);
    await updateOrderStatus(orderId, status);
    setUpdatingId(null);
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    setProductError('');

    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    if (!file.type.startsWith('image/')) {
      setProductError('Please select an image file (JPG, PNG, or WebP).');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProductError('Image must be 5MB or smaller.');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const resetProductForm = () => {
    setProductForm({
      name: '',
      category: 'coffee',
      price: '',
      description: '',
      alt: '',
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setProductError('');
    setProductSuccess('');

    if (!imageFile) {
      setProductError('Please upload a product photo.');
      return;
    }

    setAddingProduct(true);

    const formData = new FormData();
    formData.append('name', productForm.name.trim());
    formData.append('category', productForm.category);
    formData.append('price', productForm.price);
    formData.append('description', productForm.description.trim());
    formData.append('alt', productForm.alt.trim() || productForm.name.trim());
    formData.append('image', imageFile);

    const result = await addProduct(formData);
    setAddingProduct(false);

    if (!result.success) {
      setProductError(result.error);
      return;
    }

    setProductSuccess(`${result.product.name} has been added to the menu.`);
    resetProductForm();
  };

  const categoryLabel = (id) => menuCategories.find((c) => c.id === id)?.label || id;

  const adminViews = [
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'customers', label: 'Customers', icon: Users, count: customers.length },
    { id: 'products', label: 'Products', icon: Package, count: products.length },
  ];

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="container admin-header__inner">
          <div className="admin-header__brand">
            <Link to="/" className="admin-header__logo">
              <Logo size={22} /> Brew & Bloom
            </Link>
            <p className="admin-header__subtitle">
              {isMobile ? `Admin · ${user.name}` : `Admin Dashboard — ${user.name}`}
            </p>
          </div>
          <div className="admin-header__actions">
            <button
              type="button"
              className="btn btn--outline-light admin-header__btn"
              onClick={refreshOrders}
              aria-label="Refresh orders"
            >
              <RefreshCw size={18} aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <Link to="/menu" className="btn btn--outline-light admin-header__btn" aria-label="View site">
              <ExternalLink size={18} aria-hidden="true" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              className="btn btn--primary admin-header__btn"
              onClick={() => logout()}
              aria-label="Logout"
            >
              <LogOut size={18} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="container">
          <div className="admin-stats">
            <div className="admin-stat admin-stat--pending">
              <span className="admin-stat__num">{stats.pending}</span>
              <span className="admin-stat__label">New Orders</span>
            </div>
            <div className="admin-stat admin-stat--preparing">
              <span className="admin-stat__num">{stats.preparing}</span>
              <span className="admin-stat__label">Preparing</span>
            </div>
            <div className="admin-stat admin-stat--ready">
              <span className="admin-stat__num">{stats.ready}</span>
              <span className="admin-stat__label">Ready</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__num">{stats.today}</span>
              <span className="admin-stat__label">Orders Today</span>
            </div>
          </div>

          <div className="admin-view-tabs admin-view-tabs--desktop">
            {adminViews.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                className={`admin-view-tab${view === id ? ' active' : ''}`}
                onClick={() => setView(id)}
              >
                {label}{count !== undefined ? ` (${count})` : ''}
              </button>
            ))}
          </div>

          {view === 'orders' ? (
            <>
              <details className="admin-guide" open={!isMobile}>
                <summary className="admin-guide__summary">What to do</summary>
                <h2>What to do</h2>
                <div className="admin-guide__steps">
                  {ORDER_STATUS_FLOW.map((step, index) => (
                    <div className="admin-guide__step" key={step.key}>
                      <span className="admin-guide__num">{index + 1}</span>
                      <div>
                        <strong>{step.label}</strong>
                        <p>{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </details>

              <div className="admin-filters">
                {[
                  { id: 'active', label: 'Active' },
                  { id: ORDER_STATUS.PENDING, label: 'Pending' },
                  { id: ORDER_STATUS.PREPARING, label: 'Preparing' },
                  { id: ORDER_STATUS.READY, label: 'Ready' },
                  { id: 'all', label: 'All' },
                ].map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    className={`admin-filter${filter === id ? ' active' : ''}`}
                    onClick={() => setFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="page-loading">
                  <div className="page-loading__spinner"></div>
                  <p>Loading orders...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="empty-state empty-state--dark">
                  <p>No orders in this category.</p>
                </div>
              ) : (
                <div className="admin-orders">
                  {filteredOrders.map((order) => {
                    const action = ADMIN_STATUS_ACTIONS[order.status];
                    const isUpdating = updatingId === order.id;
                    return (
                      <article className={`admin-order admin-order--${order.status}`} key={order.id}>
                        <div className="admin-order__header">
                          <div>
                            <h3>{order.id}</h3>
                            <p>{formatDate(order.createdAt)}</p>
                          </div>
                          <span className={`status-badge status-badge--${order.status}`}>
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </div>

                        <div className="admin-order__customer">
                          <strong>{order.customerName}</strong>
                          <span>{order.customerEmail}</span>
                          {order.customerPhone && <span>{order.customerPhone}</span>}
                        </div>

                        <ul className="admin-order__items">
                          {order.items.map((item) => (
                            <li key={`${order.id}-${item.id}`}>
                              <span>
                                {item.quantity}x {item.name}
                              </span>
                              <span>{formatPrice(item.priceNum * item.quantity)}</span>
                            </li>
                          ))}
                        </ul>

                        {order.notes && (
                          <div className="admin-order__notes">
                            <strong>Customer note:</strong> {order.notes}
                          </div>
                        )}

                        <div className="admin-order__footer">
                          <strong>Total: {formatPrice(order.total)}</strong>
                          <div className="admin-order__actions">
                            {action && (
                              <button
                                type="button"
                                className="btn btn--primary"
                                disabled={isUpdating}
                                onClick={() => handleStatusUpdate(order.id, action.next)}
                              >
                                {isUpdating ? 'Updating...' : action.label}
                              </button>
                            )}
                            {order.status !== ORDER_STATUS.COMPLETED &&
                              order.status !== ORDER_STATUS.CANCELLED && (
                                <button
                                  type="button"
                                  className="btn btn--danger"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    handleStatusUpdate(order.id, ORDER_STATUS.CANCELLED)
                                  }
                                >
                                  Cancel
                                </button>
                              )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          ) : view === 'customers' ? (
            <div className="admin-customers">
              {loading ? (
                <div className="page-loading">
                  <div className="page-loading__spinner"></div>
                  <p>Loading customers...</p>
                </div>
              ) : customers.length === 0 ? (
                <div className="empty-state empty-state--dark">
                  <p>No registered customers yet.</p>
                </div>
              ) : (
                <div className="customers-table-wrap">
                  <table className="customers-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Orders</th>
                        <th>Total Spent</th>
                        <th>Last Order</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((customer) => (
                        <tr key={customer.id}>
                          <td data-label="Name"><strong>{customer.name}</strong></td>
                          <td data-label="Email">{customer.email}</td>
                          <td data-label="Phone">{customer.phone || '—'}</td>
                          <td data-label="Orders">{customer.orderCount}</td>
                          <td data-label="Total Spent">{formatPrice(customer.totalSpent)}</td>
                          <td data-label="Last Order">
                            {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="admin-products">
              <div className="admin-product-form-wrap">
                <h2>Add New Product</h2>
                <p className="admin-product-form__desc">
                  New items appear on the menu right away for customers.
                </p>

                <form className="admin-product-form" onSubmit={handleAddProduct}>
                  {productError && <div className="auth-form__error">{productError}</div>}
                  {productSuccess && <div className="auth-form__success">{productSuccess}</div>}

                  <div className="form__row">
                    <div className="form__group">
                      <label htmlFor="product-name">Product Name</label>
                      <input
                        id="product-name"
                        name="name"
                        type="text"
                        value={productForm.name}
                        onChange={handleProductChange}
                        placeholder="e.g. Spanish Latte"
                        required
                      />
                    </div>
                    <div className="form__group">
                      <label htmlFor="product-category">Category</label>
                      <select
                        id="product-category"
                        name="category"
                        value={productForm.category}
                        onChange={handleProductChange}
                        required
                      >
                        {menuCategories.map(({ id, label }) => (
                          <option key={id} value={id}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form__row">
                    <div className="form__group">
                      <label htmlFor="product-price">Price (₱)</label>
                      <input
                        id="product-price"
                        name="price"
                        type="number"
                        min="1"
                        step="1"
                        value={productForm.price}
                        onChange={handleProductChange}
                        placeholder="e.g. 185"
                        required
                      />
                    </div>
                    <div className="form__group">
                      <label htmlFor="product-alt">Image Alt Text</label>
                      <input
                        id="product-alt"
                        name="alt"
                        type="text"
                        value={productForm.alt}
                        onChange={handleProductChange}
                        placeholder="Optional — defaults to product name"
                      />
                    </div>
                  </div>

                  <div className="form__group">
                    <label htmlFor="product-image">Product Photo</label>
                    <div className="image-upload">
                      <input
                        id="product-image"
                        name="image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageChange}
                        className="image-upload__input"
                      />
                      <label htmlFor="product-image" className="image-upload__label">
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="image-upload__preview"
                          />
                        ) : (
                          <span className="image-upload__placeholder">
                            Tap to upload photo
                            <small>JPG, PNG, or WebP — max 5MB</small>
                          </span>
                        )}
                      </label>
                      {imageFile && (
                        <button
                          type="button"
                          className="image-upload__clear"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="form__group">
                    <label htmlFor="product-description">Description</label>
                    <textarea
                      id="product-description"
                      name="description"
                      rows="3"
                      value={productForm.description}
                      onChange={handleProductChange}
                      placeholder="Short description for the menu..."
                      required
                    />
                  </div>

                  <div className="admin-product-form__actions">
                    <button type="submit" className="btn btn--primary" disabled={addingProduct}>
                      {addingProduct ? 'Adding...' : 'Add Product'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline-dark"
                      onClick={refreshProducts}
                    >
                      Refresh List
                    </button>
                  </div>
                </form>
              </div>

              {productsLoading ? (
                <div className="page-loading">
                  <div className="page-loading__spinner"></div>
                  <p>Loading products...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="empty-state empty-state--dark">
                  <p>No products yet. Add your first item above.</p>
                </div>
              ) : (
                <div className="admin-product-list">
                  <h3>Current Menu ({products.length} items)</h3>
                  <div className="admin-product-grid">
                    {products.map((product) => (
                      <article className="admin-product-card" key={product.id}>
                        <img src={resolveMediaUrl(product.image)} alt={product.alt || product.name} />
                        <div className="admin-product-card__body">
                          <span className="admin-product-card__category">
                            {categoryLabel(product.category)}
                          </span>
                          <h4>{product.name}</h4>
                          <p>{product.description}</p>
                          <strong>{product.price}</strong>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <nav className="admin-bottom-nav" aria-label="Admin sections">
        {adminViews.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            type="button"
            className={`admin-bottom-nav__btn${view === id ? ' active' : ''}`}
            onClick={() => setView(id)}
          >
            <Icon size={20} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
            {count !== undefined && <em className="admin-bottom-nav__badge">{count}</em>}
          </button>
        ))}
      </nav>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { formatPrice } from '../utils/format';
import { resolveMediaUrl } from '../utils/config';
import Header from '../components/Header';
import CartToast from '../components/CartToast';

export default function CartPage() {
  const { user } = useAuth();
  const { items, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { placeOrder } = useOrders();
  const navigate = useNavigate();

  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    if (user.role !== 'customer') return;

    setError('');
    setSubmitting(true);

    const result = await placeOrder({ items, notes, total: totalAmount });
    setSubmitting(false);

    if (result.success) {
      clearCart();
      setSuccess(result.order);
    } else {
      setError(result.error);
      if (result.unauthorized) {
        navigate('/login', { state: { from: '/cart', message: result.error } });
      }
    }
  };

  return (
    <>
      <Header />
      <CartToast />
      <main className="cart-page section">
        <div className="container">
          <div className="page-header">
            <h1>Your Cart</h1>
            <Link to="/menu" className="btn btn--outline-dark">
              Continue Shopping
            </Link>
          </div>

          {success ? (
            <div className="order-success">
              <div className="order-success__icon">
                <CheckCircle2 size={56} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h2>Order Placed!</h2>
              <p>
                Your order <strong>{success.id}</strong> has been sent to the shop. The admin will
                start preparing it shortly.
              </p>
              <div className="order-success__actions">
                <Link to="/my-orders" className="btn btn--primary">
                  View My Orders
                </Link>
                <Link to="/" className="btn btn--outline-dark">
                  Back to Home
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <p>Your cart is empty.</p>
              <Link to="/menu" className="btn btn--primary">
                Browse Menu
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items">
                {items.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <img src={resolveMediaUrl(item.image)} alt={item.name} className="cart-item__img" />
                    <div className="cart-item__info">
                      <h3>{item.name}</h3>
                      <p>{item.price} each</p>
                    </div>
                    <div className="cart-item__qty">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-item__total">
                      {formatPrice(item.priceNum * item.quantity)}
                    </div>
                    <button
                      type="button"
                      className="cart-item__remove"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <h3>Order Summary</h3>
                {error && <div className="auth-form__error">{error}</div>}
                <div className="cart-summary__row">
                  <span>Subtotal</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>
                <div className="cart-summary__row cart-summary__total">
                  <span>Total</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>

                <div className="form__group">
                  <label htmlFor="notes">Special Instructions</label>
                  <textarea
                    id="notes"
                    rows="3"
                    placeholder="e.g. less ice, oat milk, no sugar..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {!user ? (
                  <p className="cart-summary__login-hint">
                    Please <Link to="/login" state={{ from: '/cart' }}>sign in</Link> to place your
                    order.
                  </p>
                ) : user.role === 'admin' ? (
                  <p className="cart-summary__login-hint">
                    Admin accounts cannot place orders. Please use a customer account.
                  </p>
                ) : null}

                <button
                  type="button"
                  className="btn btn--primary btn--full"
                  onClick={handlePlaceOrder}
                  disabled={!user || user.role !== 'customer' || submitting}
                >
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

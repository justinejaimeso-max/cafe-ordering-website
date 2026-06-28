import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { DEFAULT_ADMIN, loadRememberedAccount } from '../utils/storage';
import Logo from '../components/Logo';
import { resolveMediaUrl } from '../utils/config';
import AuthCardClose from '../components/AuthCardClose';

export default function LoginPage() {
  const { login, user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const successMessage = location.state?.message;
  const pendingItem = location.state?.pendingItem;
  const handledLogin = useRef(false);

  const remembered = loadRememberedAccount();

  const [email, setEmail] = useState(
    location.state?.registeredEmail || remembered?.email || ''
  );
  const [password, setPassword] = useState(remembered?.password || '');
  const [rememberMe, setRememberMe] = useState(Boolean(remembered));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user || handledLogin.current) return;

    handledLogin.current = true;

    if (user.role === 'customer' && pendingItem) {
      addToCart(pendingItem);
    }

    const goToMenu = from === '/menu' || from === '/#menu';
    navigate(user.role === 'admin' ? '/admin' : goToMenu ? '/menu' : from, {
      replace: true,
    });
  }, [user, navigate, from, pendingItem, addToCart]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await login(email, password, rememberMe);
    setSubmitting(false);
    if (!result.success) {
      setError(result.error);
      handledLogin.current = false;
    }
  };

  if (user) return null;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <AuthCardClose />
        <Link to="/" className="auth-card__logo">
          <Logo size={28} /> Brew & Bloom
        </Link>
        <h1>Welcome Back</h1>
        <p className="auth-card__subtitle">Sign in to order or manage the shop</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {successMessage && <div className="auth-form__success">{successMessage}</div>}
          {error && <div className="auth-form__error">{error}</div>}

          {pendingItem && (
            <div className="auth-pending-item">
              <img src={resolveMediaUrl(pendingItem.image)} alt={pendingItem.alt} />
              <div>
                <strong>{pendingItem.name}</strong>
                <p>Sign in to add this item to your cart</p>
              </div>
            </div>
          )}

          <div className="form__group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              required
            />
          </div>

          <div className="form__group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
            />
          </div>

          <div className="auth-form__options">
            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="auth-form__link">
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-card__footer">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            state={{
              pendingItem,
              from,
              reason: pendingItem ? 'add-to-cart' : undefined,
            }}
          >
            Create one
          </Link>
        </p>

        <div className="auth-demo">
          <p><strong>Demo Admin Account</strong></p>
          <p>Email: {DEFAULT_ADMIN.email}</p>
          <p>Password: {DEFAULT_ADMIN.password}</p>
        </div>
      </div>
    </div>
  );
}

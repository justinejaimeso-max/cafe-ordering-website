import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { resolveMediaUrl } from '../utils/config';
import AuthCardClose from '../components/AuthCardClose';

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAddToCart = location.state?.reason === 'add-to-cart';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === 'customer') {
      navigate(location.state?.from || '/', { replace: true });
    } else if (user?.role === 'admin') {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate, location.state?.from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await register(name, email, password, phone);
    setSubmitting(false);

    if (result.success) {
      navigate('/login', {
        state: {
          registeredEmail: email,
          message: 'Account created successfully! Please sign in to continue.',
          pendingItem: location.state?.pendingItem,
          from: location.state?.from || '/menu',
        },
        replace: true,
      });
    } else {
      setError(result.error);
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
        <h1>Create Account</h1>
        <p className="auth-card__subtitle">
          {isAddToCart
            ? 'You need an account before adding items to your cart.'
            : 'Register as a customer to place orders'}
        </p>

        {isAddToCart && location.state?.pendingItem && (
          <div className="auth-pending-item">
            <img src={resolveMediaUrl(location.state.pendingItem.image)} alt={location.state.pendingItem.alt} />
            <div>
              <strong>{location.state.pendingItem.name}</strong>
              <p>Sign up to add this item to your cart</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-form__error">{error}</div>}

          <div className="form__group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>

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
            <label htmlFor="phone">Mobile Number</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+63 9XX XXX XXXX"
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
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{
              pendingItem: location.state?.pendingItem,
              from: location.state?.from || '/menu',
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

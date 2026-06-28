import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { maskEmail } from '../utils/storage';
import Logo from '../components/Logo';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await requestPasswordReset(email);
    setSubmitting(false);

    if (result.success) {
      setSent(result);
    } else {
      setError(result.error);
    }
  };

  const handleContinue = () => {
    navigate('/reset-password', {
      state: {
        email: sent.contact,
        maskedEmail: maskEmail(sent.contact),
      },
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-card__logo">
          <Logo size={28} /> Brew & Bloom
        </Link>
        <h1>Forgot Password</h1>
        <p className="auth-card__subtitle">
          Enter your email address and we&apos;ll send you a reset code
        </p>

        {!sent ? (
          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-form__error">{error}</div>}

            <div className="form__group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                required
              />
            </div>

            <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <div className="auth-sent">
            <div className="auth-form__success">{sent.message}</div>
            <p className="auth-sent__hint">
              Check your inbox and spam folder for the 6-digit code.
            </p>
            <button type="button" className="btn btn--primary btn--full" onClick={handleContinue}>
              Enter Reset Code
            </button>
          </div>
        )}

        <p className="auth-card__footer">
          Remember your password? <Link to="/login">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

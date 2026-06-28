import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const maskedEmail = location.state?.maskedEmail || '';

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!email) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <Link to="/" className="auth-card__logo">
            <Logo size={28} /> Brew & Bloom
          </Link>
          <h1>Reset Password</h1>
          <p className="auth-card__subtitle">Please request a reset code first.</p>
          <Link to="/forgot-password" className="btn btn--primary btn--full">
            Forgot Password
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await resetPassword(email, code, password);
    setSubmitting(false);

    if (result.success) {
      navigate('/login', {
        state: {
          registeredEmail: email,
          message: 'Password reset successful! Please sign in with your new password.',
        },
        replace: true,
      });
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-card__logo">
          <Logo size={28} /> Brew & Bloom
        </Link>
        <h1>Reset Password</h1>
        <p className="auth-card__subtitle">
          Enter the 6-digit code sent to <strong>{maskedEmail}</strong>
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-form__error">{error}</div>}

          <div className="form__group">
            <label htmlFor="code">Reset Code</label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="6-digit code"
              required
            />
          </div>

          <div className="form__group">
            <label htmlFor="password">New Password</label>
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

          <div className="form__group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <p className="auth-card__footer">
          Didn&apos;t receive a code? <Link to="/forgot-password">Request again</Link>
        </p>
      </div>
    </div>
  );
}

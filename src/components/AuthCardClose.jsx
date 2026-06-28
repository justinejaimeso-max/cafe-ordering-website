import { useNavigate, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';

export default function AuthCardClose() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const handleClose = () => {
    if (from && from !== '/login' && from !== '/register') {
      navigate(from);
      return;
    }
    navigate('/');
  };

  return (
    <button
      type="button"
      className="auth-card__close"
      onClick={handleClose}
      aria-label="Close"
    >
      <X size={20} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

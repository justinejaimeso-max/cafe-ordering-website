import { CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartToast() {
  const { toast } = useCart();

  if (!toast) return null;

  return (
    <div className="cart-toast" role="status">
      <span className="cart-toast__icon">
        <CheckCircle2 size={20} strokeWidth={2} aria-hidden="true" />
      </span>
      {toast}
    </div>
  );
}

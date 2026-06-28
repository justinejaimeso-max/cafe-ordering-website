import { useState } from 'react';
import { Star } from 'lucide-react';

export default function OrderRating({ order, onRate }) {
  const [hover, setHover] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleRate = async (value) => {
    if (order.rating || submitting) return;

    setError('');
    setSubmitting(true);
    const result = await onRate(order.id, value);
    setSubmitting(false);

    if (!result.success) {
      setError(result.error);
    }
  };

  const display = hover || order.rating || 0;

  return (
    <div className="order-rating">
      <p className="order-rating__label">
        {order.rating ? 'Your rating' : 'Rate this order'}
      </p>
      <div
        className="order-rating__stars"
        onMouseLeave={() => !order.rating && setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={`order-rating__star${value <= display ? ' active' : ''}`}
            disabled={Boolean(order.rating) || submitting}
            onMouseEnter={() => !order.rating && setHover(value)}
            onClick={() => handleRate(value)}
            aria-label={`${value} star${value > 1 ? 's' : ''}`}
          >
            <Star size={22} fill={value <= display ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>
      {submitting && <p className="order-rating__hint">Saving...</p>}
      {error && <p className="order-rating__error">{error}</p>}
    </div>
  );
}

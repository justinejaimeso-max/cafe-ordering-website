import { Coffee } from 'lucide-react';

export default function Logo({ size = 24, className = '' }) {
  return (
    <Coffee
      size={size}
      className={`icon icon--logo ${className}`.trim()}
      strokeWidth={2}
      aria-hidden="true"
    />
  );
}

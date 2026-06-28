export function parsePrice(price) {
  return parseInt(price.replace(/[^\d]/g, ''), 10) || 0;
}

export function formatPrice(amount) {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

const inrFormatter = new Intl.NumberFormat('en-IN');

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatPropertyPrice(price, listingType) {
  if (typeof price !== 'number' || Number.isNaN(price)) return '—';
  if (listingType === 'RENT') {
    return `₹${inrFormatter.format(price)}/mo`;
  }
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2)} Cr`;
  }
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(2)} L`;
  }
  return `₹${inrFormatter.format(price)}`;
}

export function formatEnumLabel(value) {
  if (!value) return '';
  return String(value)
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatArea(areaSqFt) {
  if (typeof areaSqFt !== 'number') return '—';
  return `${inrFormatter.format(areaSqFt)} sq.ft`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return dateTimeFormatter.format(date);
}

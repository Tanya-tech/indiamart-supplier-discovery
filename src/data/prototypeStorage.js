const SHORTLIST_KEY = 'indiamart-supplier-shortlist';
const BUYER_LOCATION_KEY = 'indiamart-buyer-location';

export function readShortlist() {
  try {
    const value = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function writeShortlist(ids) {
  localStorage.setItem(SHORTLIST_KEY, JSON.stringify(ids));
}

export function readBuyerLocation() {
  const value = localStorage.getItem(BUYER_LOCATION_KEY);
  return value === 'near-me' ? null : value || 'Bengaluru';
}

export function writeBuyerLocation(value) {
  localStorage.setItem(BUYER_LOCATION_KEY, value ?? 'near-me');
}

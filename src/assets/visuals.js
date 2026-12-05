import { resolveImageUrl } from '../utils/format';

const FOOD_ILLUSTRATIONS = {
  'paneer tikka': 'paneer-tikka',
  'hara bhara kebab': 'hara-bhara-kebab',
  'chicken 65': 'chicken-65',
  'veg dum biryani': 'veg-dum-biryani',
  'chicken dum biryani': 'chicken-dum-biryani',
  'dal makhani & butter naan': 'dal-makhani',
  'gulab jamun': 'gulab-jamun',
  'double ka meetha': 'double-ka-meetha',
  'fresh lime soda': 'fresh-lime-soda',
  'rose & cardamom badam milk': 'badam-milk',
};
const FOOD_PALETTES = {
  Starters: ['#f5e8d0', '#d8b66a', '#6b4f1d'],
  'Main Course': ['#e5efe8', '#4f7c5f', '#173b32'],
  Desserts: ['#f8e8ec', '#c57b8b', '#6d2d3d'],
  Beverages: ['#e7f2f6', '#4a8ea3', '#1d4d5c'],
};

export function getFoodFallbackSvg(category = 'Main Course', label = '') {
  const illustration = FOOD_ILLUSTRATIONS[label.trim().toLowerCase()];
  if (illustration) return '/images/illustrations/' + illustration + '.png';
  const [bg, accent, ink] = FOOD_PALETTES[category] || FOOD_PALETTES['Main Course'];
  const initials = (label || category).slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><rect width="400" height="240" fill="${bg}"/><circle cx="200" cy="116" r="68" fill="#ffffff" opacity="0.72"/><circle cx="200" cy="116" r="54" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="6 4"/><text x="200" y="126" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="${ink}">${initials}</text><text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="2" fill="${ink}" opacity="0.75">${category.toUpperCase()}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getVenueFallbackSvg(name = 'Wedding Venue') {
  if (name.trim().toLowerCase() === 'the lakeview banquets') return '/images/illustrations/lakefront-concept.png';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#173b32"/><stop offset="100%" stop-color="#2c5d4e"/></linearGradient></defs><rect width="600" height="320" fill="url(#g)"/><path d="M90 250 L90 140 Q300 60 510 140 L510 250 Z" fill="#ffffff" opacity="0.08" stroke="#d8b66a" stroke-width="2"/><circle cx="300" cy="130" r="28" fill="#d8b66a" opacity="0.85"/><text x="300" y="215" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#ffffff">${name.replace(/&/g, '&amp;').slice(0, 32)}</text><text x="300" y="242" text-anchor="middle" font-family="sans-serif" font-size="11" letter-spacing="3" fill="#d8b66a">WOWFOOD PARTNER VENUE</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getMediaUrl(url, fallback) {
  return url ? resolveImageUrl(url) : fallback;
}

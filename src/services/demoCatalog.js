import data from '../data/demo/catalog.json';
import { prototypeEnabled, prototypeCatalog } from './prototypeStore';
import { ApiError, apiRequest } from './api';

const failures = new Set();
export function demoCatalogActive() { return failures.size > 0; }
function setStatus(key, failed) {
  if (failed) failures.add(key); else failures.delete(key);
  window.dispatchEvent(new CustomEvent('wowfood-demo-status', { detail: demoCatalogActive() }));
}
const unavailable = (err) => !(err instanceof ApiError) || err.status === 0 || err.status >= 500 || (err.status === 200 && /API returned/i.test(err.message));
async function load(key, path, fallback, validate = Array.isArray) {
  try {
    const result = await apiRequest(path);
    if (!validate(result)) throw new ApiError('The API returned an unexpected catalogue response.', 502);
    setStatus(key, false);
    return result;
  } catch (err) {
    if (!unavailable(err)) throw err;
    setStatus(key, true);
    console.warn(`WOWFOOD: ${key} API unavailable; displaying illustrative demo data.`, err.message);
    return fallback();
  }
}
export const demoCatalog = {
  menu(params = {}) {
    if (prototypeEnabled) return Promise.resolve(prototypeCatalog.menu.filter((item) => (!params.featured || params.featured !== 'true' || item.featured) && (!params.category || item.category === params.category) && (!params.dietaryType || item.dietaryType === params.dietaryType)));
    const q = new URLSearchParams(params).toString();
    return load('menu', `/menu${q ? `?${q}` : ''}`, () => data.menu.filter((item) => (!params.featured || params.featured !== 'true' || item.featured) && (!params.category || item.category === params.category) && (!params.dietaryType || item.dietaryType === params.dietaryType)));
  },
  packages: () => prototypeEnabled ? Promise.resolve(prototypeCatalog.packages) : load('packages', '/packages', () => data.packages),
  venues: () => prototypeEnabled ? Promise.resolve(prototypeCatalog.venues) : load('venues', '/venues', () => data.venues),
  venue(id) {
    if (id.startsWith('demo-venue-')) {
      const venue = data.venues.find((entry) => entry._id === id);
      if (!venue) return Promise.reject(new ApiError('Venue not found.', 404));
      setStatus('venues', true);
      return Promise.resolve(venue);
    }
    return load('venue', `/venues/${encodeURIComponent(id)}`, () => { throw new ApiError('Venue details are temporarily unavailable. Please retry.', 503); }, (value) => !!value && typeof value === 'object' && typeof value._id === 'string');
  },
};

// Probe every catalogue endpoint so failures from previously visited pages are cleared on recovery.
export async function retryDemoCatalog() {
  await Promise.allSettled([demoCatalog.menu(), demoCatalog.packages(), demoCatalog.venues()]);
  if (!failures.has('venues')) setStatus('venue', false);
  window.dispatchEvent(new Event('wowfood-catalog-retry'));
}

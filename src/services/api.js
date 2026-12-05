const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'hh_admin_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, isFormData = false, auth = false } = options;
  const headers = {};

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  // Bound read requests so an unresponsive backend cannot stall browsing indefinitely.
  const controller = method === 'GET' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 10000) : null;
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method, headers, signal: controller?.signal,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } finally {
    if (timeout) clearTimeout(timeout);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new ApiError(`The API returned a non-JSON response (HTTP ${res.status}). Check the backend URL and deployment.`, res.status >= 400 && res.status < 500 && res.status !== 404 ? res.status : 502);
  }
  const payload = await res.json().catch(() => { throw new ApiError('The API returned invalid JSON.', res.status || 502); });
  if (!payload || typeof payload !== 'object' || !('success' in payload)) {
    throw new ApiError('The API returned an unexpected response.', res.status || 502);
  }

  if (!res.ok || payload.success === false) {
    throw new ApiError(payload.message || 'Request failed', res.status, payload.errors || []);
  }

  return payload.data;
}

export function getPdfDownloadUrl(quotationIdOrRef) {
  return `${API_BASE}/quotations/${encodeURIComponent(quotationIdOrRef)}/pdf`;
}

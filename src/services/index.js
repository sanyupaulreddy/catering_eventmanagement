import { apiRequest } from './api';
import { demoCatalog } from './demoCatalog';

export const authApi = {
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  me: () => apiRequest('/auth/me', { auth: true }),
};

export const catalogApi = {
  getPublicMenu: (params = {}) => demoCatalog.menu(params),
  getAdminMenu: () => apiRequest('/menu/admin/all', { auth: true }),
  createMenu: (data) => apiRequest('/menu', { method: 'POST', body: data, auth: true }),
  updateMenu: (id, data) => apiRequest(`/menu/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteMenu: (id) => apiRequest(`/menu/${id}`, { method: 'DELETE', auth: true }),
  uploadMenuImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return apiRequest('/menu/upload', { method: 'POST', body: fd, isFormData: true, auth: true });
  },

  getPublicPackages: () => demoCatalog.packages(),
  getLivePackages: () => apiRequest('/packages'),
  getAdminPackages: () => apiRequest('/packages/admin/all', { auth: true }),
  createPackage: (data) => apiRequest('/packages', { method: 'POST', body: data, auth: true }),
  updatePackage: (id, data) => apiRequest(`/packages/${id}`, { method: 'PUT', body: data, auth: true }),
  deletePackage: (id) => apiRequest(`/packages/${id}`, { method: 'DELETE', auth: true }),

  getPublicVenues: () => demoCatalog.venues(),
  getLiveVenues: () => apiRequest('/venues'),
  getPublicVenue: (id) => demoCatalog.venue(id),
  getVenueAvailability: (id, params) => {
    const q = new URLSearchParams(params).toString();
    return apiRequest(`/venues/${id}/availability?${q}`);
  },
  getAdminVenues: () => apiRequest('/venues/admin/all', { auth: true }),
  createVenue: (data) => apiRequest('/venues', { method: 'POST', body: data, auth: true }),
  updateVenue: (id, data) => apiRequest(`/venues/${id}`, { method: 'PUT', body: data, auth: true }),
  deactivateVenue: (id) => apiRequest(`/venues/${id}`, { method: 'DELETE', auth: true }),
  uploadVenueImages: (files) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    return apiRequest('/venues/upload', { method: 'POST', body: fd, isFormData: true, auth: true });
  },
  getVenueBlocks: () => apiRequest('/venues/blocks/all', { auth: true }),
  createVenueBlock: (data) => apiRequest('/venues/blocks', { method: 'POST', body: data, auth: true }),
  deleteVenueBlock: (id) => apiRequest(`/venues/blocks/${id}`, { method: 'DELETE', auth: true }),
};

export const enquiryApi = {
  submitPublic: (data) => apiRequest('/enquiries', { method: 'POST', body: data }),
  listAdmin: () => apiRequest('/enquiries', { auth: true }),
  updateStatus: (id, status) => apiRequest(`/enquiries/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
};

export const quotationApi = {
  getPublicByRef: (ref) => apiRequest(`/quotations/public/${encodeURIComponent(ref)}`),
  acceptPublic: (id) => apiRequest(`/quotations/${id}/accept`, { method: 'POST' }),
  listAdmin: () => apiRequest('/quotations', { auth: true }),
  createAdmin: (data) => apiRequest('/quotations', { method: 'POST', body: data, auth: true }),
  sendAdmin: (id) => apiRequest(`/quotations/${id}/send`, { method: 'POST', auth: true }),
};

export const bookingApi = {
  createHold: (data) => apiRequest('/bookings/holds', { method: 'POST', body: data }),
  lookupStatus: (params) => {
    const q = new URLSearchParams(params).toString();
    return apiRequest(`/bookings/status?${q}`);
  },
  listAdmin: () => apiRequest('/bookings', { auth: true }),
  createAdmin: (data) => apiRequest('/bookings', { method: 'POST', body: data, auth: true }),
  confirmPending: (id) => apiRequest(`/bookings/${id}/confirm`, { method: 'POST', auth: true }),
  reschedule: (id, data) => apiRequest(`/bookings/${id}/reschedule`, { method: 'PATCH', body: data, auth: true }),
  cancel: (id, reason) => apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH', body: { reason }, auth: true }),
};

export const paymentApi = {
  createOrder: (data) => apiRequest('/payments/create-order', { method: 'POST', body: data }),
  simulateCheckout: (data) => apiRequest('/payments/test-checkout', { method: 'POST', body: data }),
  verify: (data) => apiRequest('/payments/verify', { method: 'POST', body: data }),
  listAdmin: () => apiRequest('/payments', { auth: true }),
  recordManual: (data) => apiRequest('/payments/manual', { method: 'POST', body: data, auth: true }),
};

export const eventApi = {
  listAdmin: () => apiRequest('/events', { auth: true }),
  getWorkspace: (id) => apiRequest(`/events/${id}`, { auth: true }),
  updateStatus: (id, status) => apiRequest(`/events/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  assignStaff: (id, staffIds) => apiRequest(`/events/${id}/staff`, { method: 'PUT', body: { staffIds }, auth: true }),
  addTask: (id, data) => apiRequest(`/events/${id}/tasks`, { method: 'POST', body: data, auth: true }),
  updateTask: (id, taskId, data) => apiRequest(`/events/${id}/tasks/${taskId}`, { method: 'PATCH', body: data, auth: true }),
  deleteTask: (id, taskId) => apiRequest(`/events/${id}/tasks/${taskId}`, { method: 'DELETE', auth: true }),
  addExpense: (id, data) => apiRequest(`/events/${id}/expenses`, { method: 'POST', body: data, auth: true }),
  deleteExpense: (id, expenseId) => apiRequest(`/events/${id}/expenses/${expenseId}`, { method: 'DELETE', auth: true }),
};

export const adminPeopleApi = {
  getDashboard: () => apiRequest('/admin/dashboard', { auth: true }),
  listCustomers: () => apiRequest('/admin/customers', { auth: true }),
  listStaff: () => apiRequest('/admin/staff', { auth: true }),
  createStaff: (data) => apiRequest('/admin/staff', { method: 'POST', body: data, auth: true }),
  updateStaff: (id, data) => apiRequest(`/admin/staff/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteStaff: (id) => apiRequest(`/admin/staff/${id}`, { method: 'DELETE', auth: true }),
  listAuditLogs: () => apiRequest('/admin/audit-logs', { auth: true }),
};

export const feedbackApi = {
  listPublic: () => apiRequest('/feedback'),
  submitPublic: (data) => apiRequest('/feedback', { method: 'POST', body: data }),
  listAdmin: () => apiRequest('/feedback/admin/all', { auth: true }),
};

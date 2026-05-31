// Uses VITE_API_URL env variable for production, falls back to /api (proxied by Vite in dev)
const BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  getRooms: (params = {}) => { const qs = new URLSearchParams(params).toString(); return request(`/rooms${qs ? '?' + qs : ''}`); },
  getRoom: (id) => request(`/rooms/${id}`),
  createRoom: (body) => request('/rooms', { method: 'POST', body }),
  updateRoom: (id, body) => request(`/rooms/${id}`, { method: 'PUT', body }),
  deleteRoom: (id) => request(`/rooms/${id}`, { method: 'DELETE' }),

  createBooking: (body) => request('/bookings', { method: 'POST', body }),
  payBooking: (ref) => request(`/bookings/${ref}/pay`, { method: 'POST' }),
  getBookingByRef: (ref) => request(`/bookings/ref/${ref}`),
  cancelBooking: (ref) => request(`/bookings/${ref}/cancel`, { method: 'PUT' }),
  getAllBookings: (params = {}) => { const qs = new URLSearchParams(params).toString(); return request(`/bookings${qs ? '?' + qs : ''}`); },
  updateBooking: (id, body) => request(`/bookings/${id}`, { method: 'PUT', body }),

  adminLogin: (body) => request('/admin/login', { method: 'POST', body }),
  getDashboard: () => request('/admin/dashboard'),
  getPromos: () => request('/admin/promos'),
  createPromo: (body) => request('/admin/promos', { method: 'POST', body }),
  togglePromo: (id, is_active) => request(`/admin/promos/${id}`, { method: 'PUT', body: { is_active } }),
  validatePromo: (code, amount) => request('/admin/promos/validate', { method: 'POST', body: { code, amount } }),
};

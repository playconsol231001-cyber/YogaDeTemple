export const API_BASE_URL = 'http://13.212.62.197:3000';

async function request(path, options = {}) {
  const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...(isMultipart ? {} : {'Content-Type': 'application/json'}), ...(options.headers || {})},
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const validationMessage = Object.values(payload.errors || {}).flat?.()?.[0];
    const message = payload.message || validationMessage || payload.error || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return payload;
}

export const api = {
  login: body => request('/api/auth/login', {method: 'POST', body: JSON.stringify(body)}),
  signup: body => request('/api/auth/signup', {method: 'POST', body: JSON.stringify(body)}),
  googleLogin: idToken => request('/api/auth/callback/google', {method: 'POST', body: JSON.stringify({idToken})}),
  forgotPassword: email => request('/api/forgot-password', {method: 'POST', body: JSON.stringify({email})}),
  verifyOtp: body => request('/api/verify-otp', {method: 'POST', body: JSON.stringify(body)}),
  resetPassword: body => request('/api/reset-password', {method: 'POST', body: JSON.stringify(body)}),
  logout: token => request('/api/logout', {method: 'POST', headers: {Authorization: `Bearer ${token}`}}),
  resendVerification: email => request('/api/send-verification-email', {method: 'POST', body: JSON.stringify({email})}),
  getUser: token => request('/api/auth/getuser', {headers: {Authorization: `Bearer ${token}`}}),
  updateUser: (token, body) => {
    const form = new FormData();
    Object.entries(body).forEach(([key, value]) => {
      if (value && typeof value === 'object' && value.uri) {
        form.append(key, value);
      } else {
        form.append(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
      }
    });
    return request('/api/auth/updateuser', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: form});
  },
  saveHealthIntake: (token, body) => request('/api/health-intake/save', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  getHealthIntake: token => request('/api/health-intake/fetch', {headers: {Authorization: `Bearer ${token}`}}),
  getHomeData: () => request('/api/app-data'),
  getTipOfDay: () => request('/api/tip-of-day'),
  getExercises: () => request('/api/exercise/fetch'),
  getExercise: id => request(`/api/exercise/${id}`),
  filterCategories: search => request('/api/categories/filter', {method: 'POST', body: JSON.stringify(search ? {search} : {})}),
  getPackages: () => request('/api/buckets/fetch'),
  getPackage: id => request(`/api/buckets/${id}`),
  purchaseVideo: (token, body) => request('/api/single-video/create-order', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  checkVideoAccess: (token, id) => request(`/api/checkvideo/permission/${id}`, {headers: {Authorization: `Bearer ${token}`}}),
  getPurchasedVideos: token => request('/api/order/card', {headers: {Authorization: `Bearer ${token}`}}),
  purchasePackage: (token, body) => request('/api/bucket/create-order', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  getPurchasedPackages: token => request('/api/bucket/orders', {headers: {Authorization: `Bearer ${token}`}}),
  getBatches: (token, date) => request(`/api/batches/fetch${date ? `?date=${date}` : ''}`, {headers: token ? {Authorization: `Bearer ${token}`} : {}}),
  bookBatch: (token, body) => request('/api/request/store', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  getBookings: token => request('/api/bookings/my', {headers: {Authorization: `Bearer ${token}`}}),
  rescheduleBooking: (token, id, body) => request(`/api/bookings/${id}/reschedule`, {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  getNotifications: token => request('/api/notifications/getbyuser', {headers: {Authorization: `Bearer ${token}`}}),
  getChat: token => request('/api/chat/fetch', {headers: {Authorization: `Bearer ${token}`}}),
  sendChat: (token, message) => request('/api/chat/send', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify({message})}),
  submitFeedback: (token, body) => request('/api/feedback/store', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  getContacts: token => request('/api/emergency-contact/list', {headers: {Authorization: `Bearer ${token}`}}),
  addContact: (token, body) => request('/api/emergency-contact/store', {method: 'POST', headers: {Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}),
  getCountries: () => request('/api/country/fetch'),
  getTimezones: iso => request(`/api/get-timezone?iso=${iso}`),
  getTrainingCenters: (token, country) => request(`/api/user/training-central?country=${country}`, {headers: {Authorization: `Bearer ${token}`}}),
};
const BASE = '/api';

function getToken(type) {
  return localStorage.getItem(type === 'admin' ? 'admin_token' : 'user_token');
}

export function setToken(type, token) {
  localStorage.setItem(type === 'admin' ? 'admin_token' : 'user_token', token);
}

export function clearToken(type) {
  localStorage.removeItem(type === 'admin' ? 'admin_token' : 'user_token');
}

async function request(method, path, body, tokenType, isFormData = false) {
  const token = getToken(tokenType);
  const headers = {};

  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export const api = {
  get: (path, tokenType) => request('GET', path, null, tokenType),
  post: (path, body, tokenType, isFormData = false) =>
    request('POST', path, body, tokenType, isFormData),
  patch: (path, body, tokenType, isFormData = false) =>
    request('PATCH', path, body, tokenType, isFormData),
  delete: (path, tokenType) => request('DELETE', path, null, tokenType),
};

export const userApi = {
  getMessages: () => api.get('/user/conversation/messages', 'user'),
  sendMessage: (body) => api.post('/user/conversation/messages', body, 'user'),
  getMessagesUnreadCount: () => api.get('/user/conversation/messages/unread-count', 'user'),
  getAiConversation: () => api.get('/user/ai', 'user'),
  getAiMessages: () => api.get('/user/ai/messages', 'user'),
  sendAiMessage: (body) => api.post('/user/ai/messages', body, 'user'),

  getNotifications: (params = new URLSearchParams()) =>
    api.get(`/user/notifications${params.toString() ? `?${params.toString()}` : ''}`, 'user'),
  getNotificationsUnreadCount: () => api.get('/user/notifications/unread-count', 'user'),
  readNotification: (id) => api.patch(`/user/notifications/${id}/read`, {}, 'user'),
  readAllNotifications: () => api.patch('/user/notifications/read-all', {}, 'user'),
  

  getAccount: () => api.get('/user/account', 'user'),
  updateAccount: (body) => api.patch('/user/account', body, 'user'),



};

export const adminApi = {
  getConversations: (params = new URLSearchParams()) =>
    api.get(`/admin/conversations?${params.toString()}`, 'admin'),
  getConvMessages: (id) => api.get(`/admin/conversations/${id}/messages`, 'admin'),
  replyMessage: (id, body) => api.post(`/admin/conversations/${id}/messages`, body, 'admin'),

  getUsers: (params = new URLSearchParams()) =>
    api.get(`/admin/users?${params.toString()}`, 'admin'),

  getUserStats: () => api.get('/admin/users/stats', 'admin'),

  activateUser: (id, durationDays) =>
    api.patch(`/admin/users/${id}/activate`, { duration_days: durationDays }, 'admin'),

  suspendUser: (id) =>
    api.patch(`/admin/users/${id}/suspend`, {}, 'admin'),

  deleteUser: (id) =>
    api.delete(`/admin/users/${id}`, 'admin'),

  getPublications: (params = new URLSearchParams()) =>
    api.get(`/admin/publications?${params.toString()}`, 'admin'),
  createPublication: (body, isFormData = false) =>
    api.post('/admin/publications', body, 'admin', isFormData),
  updatePublication: (id, body, isFormData = false) =>
    api.patch(`/admin/publications/${id}`, body, 'admin', isFormData),
  deletePublication: (id) => api.delete(`/admin/publications/${id}`, 'admin'),

  getSettings: () => api.get('/admin/settings', 'admin'),
  updateSettings: (body) => api.patch('/admin/settings', body, 'admin'),
};
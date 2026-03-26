const BASE_URL = '/api';

function getToken(role = 'user') {
  return localStorage.getItem(`${role}_token`);
}

export function saveToken(role, token) {
  localStorage.setItem(`${role}_token`, token);
}

export function removeToken(role) {
  localStorage.removeItem(`${role}_token`);
}

async function request(method, path, body, role = 'user', isFormData = false) {
  const token = getToken(role);
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const opts = { method, headers };
  if (body) opts.body = isFormData ? body : JSON.stringify(body);

  try {
    const res = await fetch(`${BASE_URL}${path}`, opts);
    let data;
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'Erreur réseau' } };
  }
}

export const api = {
  get: (path, role) => request('GET', path, null, role),
  post: (path, body, role, isFormData) => request('POST', path, body, role, isFormData),
  patch: (path, body, role, isFormData) => request('PATCH', path, body, role, isFormData),
  delete: (path, role) => request('DELETE', path, null, role),
};

export const userApi = {
  login: (body) => api.post('/auth/login', body),
  register: (body) => api.post('/auth/register', body),
  logout: () => api.post('/auth/logout', {}, 'user'),
  me: () => api.get('/auth/me', 'user'),

  updateAccount: (body) => api.patch('/user/account', body, 'user'),

  getPublications: (params) => api.get(`/publications?${params}`, 'user'),
  getPublication: (id) => api.get(`/publications/${id}`, 'user'),

  getConversation: () => api.get('/user/conversation', 'user'),
  getMessages: () => api.get('/user/conversation/messages', 'user'),
  sendMessage: (body) => api.post('/user/conversation/messages', body, 'user'),
  getMessagesUnreadCount: () => api.get('/user/conversation/messages/unread-count', 'user'),
  getAiConversation: () => api.get('/user/ai', 'user'),
  getAiMessages: () => api.get('/user/ai/messages', 'user'),
  sendAiMessage: (body) => api.post('/user/ai/messages', body, 'user'),

  getNotifications: (params) => api.get(`/user/notifications?${params}`, 'user'),
  getNotificationsUnreadCount: () => api.get('/user/notifications/unread-count', 'user'),
  readNotification: (id) => api.patch(`/user/notifications/${id}/read`, {}, 'user'),
  readAllNotifications: () => api.patch('/user/notifications/read-all', {}, 'user'),

  getSettings: () => api.get('/settings', 'user'),
};

export const adminApi = {
  login: (body) => api.post('/admin/auth/login', body),
  logout: () => api.post('/admin/auth/logout', {}, 'admin'),
  me: () => api.get('/admin/auth/me', 'admin'),
  updateAccount: (body) => api.patch('/admin/auth/account', body, 'admin'),

  getUsers: (params) => api.get(`/admin/users?${params}`, 'admin'),
  getUserStats: () => api.get('/admin/users/stats', 'admin'),
  getUser: (id) => api.get(`/admin/users/${id}`, 'admin'),
  activateUser: (id) => api.patch(`/admin/users/${id}/activate`, {}, 'admin'),
  suspendUser: (id) => api.patch(`/admin/users/${id}/suspend`, {}, 'admin'),
  reactivateUser: (id) => api.patch(`/admin/users/${id}/reactivate`, {}, 'admin'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`, 'admin'),

  getPublications: (params) => api.get(`/admin/publications?${params}`, 'admin'),
  getPublication: (id) => api.get(`/admin/publications/${id}`, 'admin'),
  createPublication: (body, isFormData) => api.post('/admin/publications', body, 'admin', isFormData),
  updatePublication: (id, body, isFormData) => api.patch(`/admin/publications/${id}`, body, 'admin', isFormData),
  deletePublication: (id) => api.delete(`/admin/publications/${id}`, 'admin'),

  getConversations: (params) => api.get(`/admin/conversations?${params}`, 'admin'),
  getConvMessages: (id) => api.get(`/admin/conversations/${id}/messages`, 'admin'),
  replyMessage: (id, body) => api.post(`/admin/conversations/${id}/messages`, body, 'admin'),

  getSettings: () => api.get('/admin/settings', 'admin'),
  updateSettings: (body) => api.patch('/admin/settings', body, 'admin'),
};
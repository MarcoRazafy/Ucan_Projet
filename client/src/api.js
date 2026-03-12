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
  if (token) headers['Authorization'] = `Bearer ${token}`;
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
  post: (path, body, tokenType, isFormData) => request('POST', path, body, tokenType, isFormData),
  patch: (path, body, tokenType, isFormData) => request('PATCH', path, body, tokenType, isFormData),
  delete: (path, tokenType) => request('DELETE', path, null, tokenType),
  getNotificationsUnreadCount: () => api.get('/user/notifications/unread-count'),
  getMessagesUnreadCount: () => api.get('/user/messages/unread-count'),
};

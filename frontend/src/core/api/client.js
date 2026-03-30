const BASE = '/api';

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    // Auto-logout on expired/invalid token
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new ApiError(401, 'Session expired. Please log in again.');
  }
  if (!res.ok) throw new ApiError(res.status, data.error || res.statusText);
  return data;
}

export const api = {
  get: (path) => fetch(`${BASE}${path}`, {
    headers: authHeaders()
  }).then(handleResponse),

  post: (path, body) => fetch(`${BASE}${path}`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body:    JSON.stringify(body)
  }).then(handleResponse),

  postForm: (path, formData) => fetch(`${BASE}${path}`, {
    method:  'POST',
    headers: authHeaders(),
    body:    formData
  }).then(handleResponse),

  del: (path) => fetch(`${BASE}${path}`, {
    method:  'DELETE',
    headers: authHeaders()
  }).then(handleResponse)
};

export { ApiError };

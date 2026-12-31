const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const PROD_API_URL = 'https://online-food-application-1.onrender.com/api';
const LOCAL_API_URL = 'http://localhost:5000/api';
const envUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isLocalEnvUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(envUrl);

const BASE = isLocalHost
  ? (envUrl || LOCAL_API_URL)
  : (envUrl && !isLocalEnvUrl ? envUrl : PROD_API_URL);

export async function api(path, { method = 'GET', body, token, onUnauthorized } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token) onUnauthorized?.();
  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function uploadFile(file, token, onUnauthorized) {
  const formData = new FormData();
  formData.append('image', file);
  const response = await fetch(BASE + '/upload', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token) onUnauthorized?.();
  if (!response.ok) {
    const error = new Error(data.message || 'Image upload failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

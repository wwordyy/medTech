const API_URL = import.meta.env.DEV ? '/api' : 'http://localhost:3001/api';

function parseJsonResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return Promise.reject(new Error('Сервер вернул не JSON. Убедитесь, что бэкенд запущен на порту 3001.'));
  }
  return response.json();
}

export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  const data = await parseJsonResponse(response).catch((e) => {
    throw new Error(e.message || 'Ошибка при создании пользователя');
  });
  if (!response.ok) throw new Error(data.error || 'Ошибка при создании пользователя');
  return data;
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonResponse(response).catch((e) => {
    throw new Error(e.message || 'Ошибка при авторизации');
  });
  if (!response.ok) throw new Error(data.error || 'Ошибка при авторизации');
  return data;
}

export async function setPasswordByEmail(email, newPassword) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), new_password: newPassword }),
  });
  const data = await parseJsonResponse(response).catch((e) => {
    throw new Error(e.message || 'Сервер недоступен. Запустите бэкенд (порт 3001).');
  });
  if (!response.ok) throw new Error(data.error || 'Ошибка смены пароля');
  return data;
}


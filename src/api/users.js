const API_BASE = 'http://localhost:3001/api';

export async function getUserProfile(userId) {
  const res = await fetch(`${API_BASE}/users/${userId}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Ошибка загрузки профиля' }));
    throw new Error(err.error || 'Ошибка загрузки профиля');
  }
  return await res.json();
}

export async function updateUserProfile(userId, data) {
  const res = await fetch(`${API_BASE}/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Ошибка обновления профиля' }));
    throw new Error(err.error || 'Ошибка обновления профиля');
  }
  return await res.json();
}

export async function changeUserPassword(userId, current_password, new_password) {
  const res = await fetch(`${API_BASE}/users/${userId}/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ current_password, new_password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Ошибка смены пароля' }));
    throw new Error(err.error || 'Ошибка смены пароля');
  }
  return await res.json();
}



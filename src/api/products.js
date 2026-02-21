const API_URL = 'http://localhost:3001/api/products';

export async function getProducts() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('Ошибка загрузки товаров');
  return res.json();
}

export async function getProductById(id) {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) throw new Error('Ошибка загрузки товара');
  return res.json();
}

export async function createProduct(data, userId) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, user_id: userId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Ошибка создания товара' }));
    throw new Error(err.error || 'Ошибка создания товара');
  }
  return res.json();
}

export async function updateProduct(id, data, userId) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, user_id: userId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Ошибка обновления товара' }));
    throw new Error(err.error || 'Ошибка обновления товара');
  }
  return res.json();
}

export async function deleteProduct(id, userId) {
  const res = await fetch(`${API_URL}/${id}?user_id=${userId}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Ошибка удаления товара' }));
    throw new Error(err.error || 'Ошибка удаления товара');
  }
  return res.json();
}

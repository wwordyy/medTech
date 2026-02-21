const API_BASE = 'http://localhost:3001/api';

// Получить все записи корзины пользователя
export async function getCart(userId) {
  if (!userId) throw new Error('userId не указан');

  const response = await fetch(`${API_BASE}/cart/user/${userId}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при загрузке корзины' }));
    throw new Error(error.error || 'Ошибка при загрузке корзины');
  }

  const data = await response.json();
  return data.cartItems; 
}

// Добавить товар в корзину
export async function addToCart(userId, productId, quantity = 1) {
  if (!userId || !productId) throw new Error('userId или productId не указаны');

  const response = await fetch(`${API_BASE}/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, product_id: productId, quantity })
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при добавлении в корзину' }));
    throw new Error(error.error || 'Ошибка при добавлении в корзину');
  }

  const data = await response.json();
  return data.cartItem; // объект созданной записи
}

// Удалить товар из корзины
export async function removeFromCart(cartItemId) {
  const response = await fetch(`${API_BASE}/cart/${cartItemId}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при удалении из корзины' }));
    throw new Error(error.error || 'Ошибка при удалении из корзины');
  }

  const data = await response.json();
  return data.message;
}

// Очистить корзину пользователя
export async function clearCart(userId) {
  const response = await fetch(`${API_BASE}/cart/user/${userId}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при удалении всех записей' }));
    throw new Error(error.error || 'Ошибка при удалении всех записей');
  }

  const data = await response.json();
  return data.message;
}

// Обновить количество позиции корзины
export async function updateCartItemQuantity(cartItemId, quantity) {
  const response = await fetch(`${API_BASE}/cart/${cartItemId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity })
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при обновлении количества' }));
    throw new Error(error.error || 'Ошибка при обновлении количества');
  }
  const data = await response.json();
  return data.cartItem;
}


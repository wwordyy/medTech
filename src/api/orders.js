const API_BASE = 'http://localhost:3001/api';

// Создание заказа
export async function createOrder(orderData) {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при создании заказа' }));
    throw new Error(error.error || 'Ошибка при создании заказа');
  }

  return await response.json();
}

// Получение заказов пользователя
export async function getUserOrders(userId) {
  if (!userId) throw new Error('userId не указан');

  const response = await fetch(`${API_BASE}/orders/user/${userId}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при загрузке заказов' }));
    throw new Error(error.error || 'Ошибка при загрузке заказов');
  }

  return await response.json();
}

/**
 * Получение всех заказов (только для администратора)
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function getAllOrders(userId) {
  const response = await fetch(`${API_BASE}/orders?user_id=${userId}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при загрузке заказов' }));
    throw new Error(error.error || 'Ошибка при загрузке заказов');
  }
  return await response.json();
}

/**
 * Обновление статуса заказа (только для администратора)
 * @param {number} orderId - ID заказа
 * @param {string} status - Новый статус
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function updateOrderStatus(orderId, status, userId) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status, user_id: userId })
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при обновлении статуса заказа' }));
    throw new Error(error.error || 'Ошибка при обновлении статуса заказа');
  }
  return await response.json();
}

/**
 * Удаление заказа (только для администратора)
 * @param {number} orderId - ID заказа
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function deleteOrder(orderId, userId) {
  const response = await fetch(`${API_BASE}/orders/${orderId}?user_id=${userId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при удалении заказа' }));
    throw new Error(error.error || 'Ошибка при удалении заказа');
  }
  return await response.json();
}
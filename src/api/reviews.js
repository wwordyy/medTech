const API_BASE = 'http://localhost:3001/api';

// Создание отзыва
export async function createReview(reviewData) {
  const response = await fetch(`${API_BASE}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(reviewData)
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при создании отзыва' }));
    throw new Error(error.error || 'Ошибка при создании отзыва');
  }

  return await response.json();
}

// Отзывы по товару
export async function getProductReviews(productId) {
  if (!productId) throw new Error('productId не указан');
  const response = await fetch(`${API_BASE}/reviews/product/${productId}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка загрузки отзывов' }));
    throw new Error(error.error || 'Ошибка загрузки отзывов');
  }
  return response.json();
}

/**
 * Получение всех отзывов (только для администратора)
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function getAllReviews(userId) {
  const response = await fetch(`${API_BASE}/reviews?user_id=${userId}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при загрузке отзывов' }));
    throw new Error(error.error || 'Ошибка при загрузке отзывов');
  }
  return await response.json();
}

/**
 * Удаление отзыва (только для администратора)
 * @param {number} reviewId - ID отзыва
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function deleteReview(reviewId, userId) {
  const response = await fetch(`${API_BASE}/reviews/${reviewId}?user_id=${userId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка при удалении отзыва' }));
    throw new Error(error.error || 'Ошибка при удалении отзыва');
  }
  return await response.json();
}
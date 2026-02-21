const API_URL = 'http://localhost:3001/api';

export async function getCategories() {
    const response = await fetch(`${API_URL}/categories`);
    if (!response.ok) {
        throw new Error('Ошибка при получении категорий');
    }
    return await response.json();
}

export async function getFilteredProducts(categoryIds = []) {
  const param = categoryIds.length > 0 ? categoryIds.join(',') : '';
  const url = param ? `${API_URL}/products/filtered?categories=${param}` : `${API_URL}/products/filtered`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Ошибка загрузки товаров');
  return res.json();
}

/**
 * Создание новой категории (только для администратора)
 * @param {Object} categoryData - Данные категории { name }
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function createCategory(categoryData, userId) {
    const response = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...categoryData, user_id: userId }),
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка при создании категории' }));
        throw new Error(error.error || 'Ошибка при создании категории');
    }
    return await response.json();
}

/**
 * Обновление категории (только для администратора)
 * @param {number} id - ID категории
 * @param {Object} categoryData - Данные для обновления { name }
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function updateCategory(id, categoryData, userId) {
    const response = await fetch(`${API_URL}/categories/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...categoryData, user_id: userId }),
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка при обновлении категории' }));
        throw new Error(error.error || 'Ошибка при обновлении категории');
    }
    return await response.json();
}

/**
 * Удаление категории (только для администратора)
 * @param {number} id - ID категории
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function deleteCategory(id, userId) {
    const response = await fetch(`${API_URL}/categories/${id}?user_id=${userId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка при удалении категории' }));
        throw new Error(error.error || 'Ошибка при удалении категории');
    }
    return await response.json();
}


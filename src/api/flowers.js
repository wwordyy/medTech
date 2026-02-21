const API_URL = 'http://localhost:3001/api/flowers';

export async function getFlowers() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении цветов');
    }
    return await response.json();
}

export async function getFlowerById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении цветка');
    }
    return await response.json();
}

/**
 * Создание нового цветка (только для администратора)
 * @param {Object} flowerData - Данные цветка
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function createFlower(flowerData, userId) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...flowerData, user_id: userId }),
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка при создании цветка' }));
        throw new Error(error.error || 'Ошибка при создании цветка');
    }
    return await response.json();
}

/**
 * Обновление цветка (только для администратора)
 * @param {number} id - ID цветка
 * @param {Object} flowerData - Данные для обновления
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function updateFlower(id, flowerData, userId) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...flowerData, user_id: userId }),
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка при обновлении цветка' }));
        throw new Error(error.error || 'Ошибка при обновлении цветка');
    }
    return await response.json();
}

/**
 * Удаление цветка (только для администратора)
 * @param {number} id - ID цветка
 * @param {number} userId - ID пользователя (для проверки прав)
 */
export async function deleteFlower(id, userId) {
    const response = await fetch(`${API_URL}/${id}?user_id=${userId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка при удалении цветка' }));
        throw new Error(error.error || 'Ошибка при удалении цветка');
    }
    return await response.json();
}


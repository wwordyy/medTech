import { useEffect, useState } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import { useApp } from '../context/AppContext';

export default function CategoriesSidebar({ selectedCategories, onCategoryChange }) {
  const { isAdmin, user } = useApp();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Загрузка категорий
  const loadCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await getCategories();
      setCategories(categoriesData);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Ошибка при загрузке категорий:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Обработчик изменения checkbox
  const handleCategoryToggle = (categoryId) => {
    const newSelected = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    
    onCategoryChange(newSelected);
  };

  // Обработчик сброса фильтров
  const handleClearFilters = () => {
    onCategoryChange([]);
  };

  // Обработчик создания категории (только для администратора)
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Введите название категории');
      return;
    }
    try {
      const userId = user?.userId || user?.id_users;
      await createCategory({ name: newCategoryName }, userId);
      setNewCategoryName('');
      setShowAddForm(false);
      loadCategories();
    } catch (err) {
      alert(err.message);
    }
  };

  // Обработчик редактирования категории (только для администратора)
  const handleEditCategory = async (categoryId) => {
    const category = categories.find(c => c.id_categories === categoryId);
    if (!category) return;
    
    const newName = prompt('Введите новое название:', category.name);
    if (!newName || !newName.trim()) return;

    try {
      const userId = user?.userId || user?.id_users;
      await updateCategory(categoryId, { name: newName }, userId);
      loadCategories();
    } catch (err) {
      alert(err.message);
    }
  };

  // Обработчик удаления категории (только для администратора)
  const handleDeleteCategory = async (categoryId) => {
    if (!confirm('Вы уверены, что хотите удалить эту категорию?')) return;
    try {
      const userId = user?.userId || user?.id_users;
      await deleteCategory(categoryId, userId);
      loadCategories();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="categories-sidebar">
        <h3>Категории</h3>
        <div className="loading">Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="categories-sidebar">
        <h3>Категории</h3>
        <div className="error">Ошибка: {error}</div>
        <button onClick={loadCategories} className="form-btn">
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="categories-sidebar">
      <div className="categories-header">
        <h3>Категории</h3>
        {selectedCategories.length > 0 && (
          <button 
            onClick={handleClearFilters}
            className="clear-filters-btn"
          >
            Очистить
          </button>
        )}
      </div>
      
      <div className="categories-list">
        {categories.map(category => (
          <div key={category.id_categories} className="category-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ flex: 1, display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.id_categories)}
                onChange={() => handleCategoryToggle(category.id_categories)}
                className="category-checkbox"
              />
              <span className="category-name">{category.name}</span>
            </label>
            {isAdmin() && (
              <div style={{ marginLeft: '10px' }}>
                <button
                  onClick={() => handleEditCategory(category.id_categories)}
                  style={{ 
                    backgroundColor: '#4CAF50', 
                    color: 'white', 
                    border: 'none', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginRight: '5px',
                    fontSize: '12px'
                  }}
                >
                  🖋
                </button>
                <button
                  onClick={() => handleDeleteCategory(category.id_categories)}
                  style={{ 
                    backgroundColor: '#f44336', 
                    color: 'white', 
                    border: 'none', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  🗑
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {isAdmin() && (
        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #ddd' }}>
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="form-btn"
              style={{ width: '100%' }}
            >
              + Добавить категорию
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Название категории"
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
              <div style={{ display: 'flex', gap: '5px' }}>
                <button
                  onClick={handleCreateCategory}
                  className="form-btn"
                  style={{ flex: 1 }}
                >
                  Создать
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setNewCategoryName('');
                  }}
                  className="form-btn"
                  style={{ flex: 1, backgroundColor: '#999' }}
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      
      {selectedCategories.length > 0 && (
        <div className="selected-count">
          Выбрано: {selectedCategories.length}
        </div>
      )}
    </div>
  );
}


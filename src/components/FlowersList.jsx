import { useEffect, useState } from 'react';
import { getFilteredProducts } from '../api/categories';
import { useApp } from '../context/AppContext';
import CategoriesSidebar from './CategoriesSidebar';
import Reviews from './Reviews';
import { deleteProduct } from '../api/products';
import ProductForm from './ProductForm';

const FALLBACK_IMAGE = 'https://via.placeholder.com/300x200/0077C8/FFFFFF?text=Orlando+Magic';

export default function FlowersList() {
  const { addToCart, isAdmin, user } = useApp();
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterCats, setFilterCats] = useState([]);
  const [reviewsProduct, setReviewsProduct] = useState(null);
  const [formVisible, setFormVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const fetchItems = async (categoryIds = []) => {
    setLoading(true);
    try {
      const data = await getFilteredProducts(categoryIds);
      setItems(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(filterCats);
  }, [filterCats]);

  const onAddToCart = async (item) => {
    try {
      if (!item?.id_products) throw new Error('Товар не выбран');
      await addToCart(item);
      alert(`"${item.product_name}" добавлен в корзину`);
    } catch (err) {
      alert(err.message);
    }
  };

  const onCategoryChange = (ids) => setFilterCats(ids);
  const onRefresh = () => fetchItems(filterCats);
  const openReviews = (item) => setReviewsProduct(item);

  const onDelete = async (id) => {
    if (!isAdmin()) {
      alert('Недостаточно прав');
      return;
    }
    if (!confirm('Удалить этот товар?')) return;
    try {
      const uid = user?.userId || user?.id_users;
      await deleteProduct(id, uid);
      alert('Товар удалён');
      fetchItems(filterCats);
    } catch (err) {
      alert(err.message);
    }
  };

  const openEdit = (item) => {
    setEditItem(item);
    setFormVisible(true);
  };

  const openCreate = () => {
    setEditItem(null);
    setFormVisible(true);
  };

  const onFormDone = () => {
    setFormVisible(false);
    setEditItem(null);
    fetchItems(filterCats);
  };

  if (loading) {
    return <div className="placeholder">Загрузка каталога...</div>;
  }

  if (error) {
    return (
      <div className="placeholder">
        <div className="error-message">Ошибка: {error}</div>
        <button onClick={onRefresh} className="form-btn">Повторить</button>
      </div>
    );
  }

  return (
    <div className="flowers-container">
      <div className="flowers-header flowers-header-swapped">
        <div className="flowers-header-actions">
          {isAdmin() && (
            <button onClick={openCreate} className="form-btn edit-btn btn-add-product">
              + Новый товар
            </button>
          )}
          <button onClick={onRefresh} className="form-btn btn-refresh">Обновить</button>
        </div>
        <h2>Каталог товаров</h2>
      </div>

      <div className="flowers-content flowers-content-sidebar-right">
        <div className="products-section">
          <div className="products-grid">
            {items.length === 0 && (
              <div className="placeholder" style={{ gridColumn: '1 / -1' }}>
                Товаров не найдено
              </div>
            )}
            {items.map((item) => (
              <div key={item.id_products} className="product-card">
                <img
                  src={item.image || FALLBACK_IMAGE}
                  alt={item.product_name}
                  className="product-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
                <div className="product-info">
                  <div>
                    <div className="product-name">{item.product_name}</div>
                    {item.description && (
                      <div className="product-description">{item.description}</div>
                    )}
                    <div className="product-price">{item.price} ₽</div>
                    {item.category_name && (
                      <div className="product-category">{item.category_name}</div>
                    )}
                  </div>
                  <div className="product-actions">
                    <div className="product-actions-row">
                      <button onClick={() => onAddToCart(item)} className="cart-btn">
                        В корзину
                      </button>
                      <button onClick={() => openReviews(item)} className="reviews-btn">
                        Отзывы
                      </button>
                    </div>
                    {isAdmin() && (
                      <div className="product-actions-row">
                        <button onClick={() => openEdit(item)} className="edit-btn">
                          Редактировать
                        </button>
                        <button onClick={() => onDelete(item.id_products)} className="delete-btn">
                          Удалить
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <CategoriesSidebar
          selectedCategories={filterCats}
          onCategoryChange={onCategoryChange}
        />
      </div>

      {reviewsProduct && (
        <div className="reviews-modal">
          <div className="reviews-modal-content">
            <button type="button" className="close-btn" onClick={() => setReviewsProduct(null)}>
              ×
            </button>
            <h3>Отзывы: {reviewsProduct.product_name}</h3>
            <Reviews productId={reviewsProduct.id_products} />
          </div>
        </div>
      )}

      {formVisible && (
        <div className="reviews-modal">
          <div className="reviews-modal-content">
            <button
              type="button"
              className="close-btn"
              onClick={() => {
                setFormVisible(false);
                setEditItem(null);
              }}
            >
              ×
            </button>
            <ProductForm
              product={editItem}
              onSuccess={onFormDone}
              onCancel={() => {
                setFormVisible(false);
                setEditItem(null);
              }}
              userId={user?.userId || user?.id_users}
            />
          </div>
        </div>
      )}
    </div>
  );
}


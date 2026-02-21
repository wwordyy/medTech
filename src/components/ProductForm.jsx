import { useState, useEffect } from 'react';
import { createProduct, updateProduct } from '../api/products';
import { getCategories } from '../api/categories';

export default function ProductForm({ product, onSuccess, onCancel, userId }) {
  const [formData, setFormData] = useState({
    product_name: '',
    description: '',
    price: '',
    size_type: '',
    quantity: '',
    image: '',
    category_id: '',
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const list = await getCategories();
        setCategories(list);
      } catch (e) {
        console.error(e);
      }
    })();
    if (product) {
      setFormData({
        product_name: product.product_name || '',
        description: product.description || '',
        price: product.price ?? '',
        size_type: product.size_type ?? '',
        quantity: product.quantity ?? '',
        image: product.image || '',
        category_id: product.category_id ?? '',
      });
    }
  }, [product]);

  const change = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const valid = () => {
    if (!formData.product_name.trim()) {
      setError('Укажите название товара');
      return false;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Цена должна быть больше 0');
      return false;
    }
    if (!formData.quantity || parseInt(formData.quantity, 10) <= 0) {
      setError('Количество должно быть больше 0');
      return false;
    }
    setError('');
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!valid()) return;
    setLoading(true);
    setError('');
    try {
      const payload = {
        product_name: formData.product_name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        size_type: formData.size_type ? parseInt(formData.size_type, 10) : 1,
        quantity: parseInt(formData.quantity, 10),
        image: formData.image.trim() || null,
        category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
      };
      if (product) {
        await updateProduct(product.id_products, payload, userId);
      } else {
        await createProduct(payload, userId);
      }
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flower-form" style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h3>{product ? 'Редактировать товар' : 'Добавить товар'}</h3>
      {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}
      <form onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="product_name">Название товара *</label>
          <input
            type="text"
            id="product_name"
            name="product_name"
            value={formData.product_name}
            onChange={change}
            required
            placeholder="Название"
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Описание</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={change}
            placeholder="Описание"
            rows={3}
          />
        </div>
        <div className="form-group">
          <label htmlFor="price">Цена (₽) *</label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={change}
            required
            min={0}
            step="0.01"
            placeholder="0"
          />
        </div>
        <div className="form-group">
          <label htmlFor="size_type">Размер/тип (число)</label>
          <input
            type="number"
            id="size_type"
            name="size_type"
            value={formData.size_type}
            onChange={change}
            min={1}
            placeholder="1"
          />
        </div>
        <div className="form-group">
          <label htmlFor="quantity">Количество *</label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={change}
            required
            min={1}
            placeholder="1"
          />
        </div>
        <div className="form-group">
          <label htmlFor="category_id">Категория</label>
          <select
            id="category_id"
            name="category_id"
            value={formData.category_id}
            onChange={change}
          >
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id_categories} value={c.id_categories}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="image">URL картинки</label>
          <input
            type="url"
            id="image"
            name="image"
            value={formData.image}
            onChange={change}
            placeholder="https://..."
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button type="submit" className="form-btn" disabled={loading} style={{ flex: 1 }}>
            {loading ? 'Сохранение...' : product ? 'Сохранить' : 'Создать'}
          </button>
          <button type="button" onClick={onCancel} className="form-btn secondary" disabled={loading} style={{ flex: 1 }}>
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}

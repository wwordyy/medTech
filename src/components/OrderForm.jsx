import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { createOrder } from '../api/orders';
import {
  onlyLettersSpaces,
  cardDigitsOnly,
  isValidPlace,
  isValidName,
  isValidCard,
} from '../utils/validation';

export default function OrderForm({ cart, onOrderSuccess }) {
  const { user } = useApp();
  const [formData, setFormData] = useState({
    country: '',
    full_name: '',
    city: '',
    address: '',
    card: '',
    delivery_date: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
    if (name === 'full_name' || name === 'country' || name === 'city') {
      newValue = onlyLettersSpaces(value);
    } else if (name === 'card') {
      newValue = cardDigitsOnly(value);
    }
    setFormData((prev) => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.country.trim()) newErrors.country = 'Страна обязательна';
    else if (!isValidPlace(formData.country)) newErrors.country = 'Только буквы и пробелы';

    if (!formData.full_name.trim()) newErrors.full_name = 'Имя обязательно';
    else if (!isValidName(formData.full_name)) newErrors.full_name = 'Только буквы и пробелы (без цифр)';

    if (!formData.city.trim()) newErrors.city = 'Город обязателен';
    else if (!isValidPlace(formData.city)) newErrors.city = 'Только буквы и пробелы';

    if (!formData.address.trim()) newErrors.address = 'Адрес обязателен';

    if (!formData.delivery_date) {
      newErrors.delivery_date = 'Дата доставки обязательна';
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const d = new Date(formData.delivery_date);
      d.setHours(0, 0, 0, 0);
      if (d < today) newErrors.delivery_date = 'Дата не может быть в прошлом';
    }

    if (!formData.card.trim()) newErrors.card = 'Номер карты обязателен';
    else if (!isValidCard(formData.card)) newErrors.card = 'От 12 до 19 цифр';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      const orderData = {
        user_id: (user && (user.userId || user.id_users)) || null,
        country: formData.country,
        full_name: formData.full_name,
        city: formData.city,
        address: formData.address,
        card: formData.card.replace(/\D/g, ''),
        delivery_date: formData.delivery_date,
        cart_items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity || 1
        }))
      };

      if (!orderData.user_id) {
        throw new Error('Необходимо войти в систему');
      }

      await createOrder(orderData);
      
      alert('Заказ успешно оформлен!');
      if (onOrderSuccess) {
        onOrderSuccess();
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + parseFloat(item.price || 0) * (item.quantity || 1),
    0
  );

  return (
    <div className="order-form">
      <h3>Оформление заказа</h3>

      {error && <div className="error-message">{error}</div>}

      <div className="order-summary">
        <h4>Итого: {totalPrice.toFixed(2)} ₽</h4>
        <p>Позиций: {cart.length}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="country">Страна (только буквы):</label>
          <input
            id="country"
            name="country"
            value={formData.country}
            onChange={handleChange}
            className={errors.country ? 'error' : ''}
            placeholder="Россия"
          />
          {errors.country && (
            <span className="field-error">{errors.country}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="delivery_date">Дата доставки:</label>
          <input
            id="delivery_date"
            name="delivery_date"
            type="date"
            value={formData.delivery_date}
            onChange={handleChange}
            className={errors.delivery_date ? 'error' : ''}
          />
          {errors.delivery_date && (
            <span className="field-error">{errors.delivery_date}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="full_name">ФИО (только буквы):</label>
          <input
            id="full_name"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
            className={errors.full_name ? 'error' : ''}
            placeholder="Иван Иванов"
          />
          {errors.full_name && (
            <span className="field-error">{errors.full_name}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="city">Город (только буквы):</label>
          <input
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            className={errors.city ? 'error' : ''}
            placeholder="Москва"
          />
          {errors.city && (
            <span className="field-error">{errors.city}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="address">Адрес:</label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className={errors.address ? 'error' : ''}
            placeholder="Введите адрес"
            rows="3"
          />
          {errors.address && (
            <span className="field-error">{errors.address}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="card">Номер карты (только цифры, 12–19):</label>
          <input
            id="card"
            name="card"
            value={formData.card}
            onChange={handleChange}
            className={errors.card ? 'error' : ''}
            placeholder="1234567890123456"
            inputMode="numeric"
            maxLength={19}
          />
          {errors.card && (
            <span className="field-error">{errors.card}</span>
          )}
        </div>

        <button 
          type="submit" 
          className="form-btn"
          disabled={loading || cart.length === 0}
        >
          {loading ? 'Оформление...' : 'Оформить заказ'}
        </button>
      </form>
    </div>
  );
}

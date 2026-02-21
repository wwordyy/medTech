import { useState } from 'react';
import { registerUser } from '../api/auth.js';
import {
  isValidEmail,
  isValidPhone,
  isValidName,
  onlyLettersSpaces,
  phoneDigitsOnly,
} from '../utils/validation.js';

export default function RegisterForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    username: '',
    user_password: '',
    confirmPassword: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === 'username') {
      newValue = onlyLettersSpaces(value);
    } else if (name === 'phone') {
      newValue = phoneDigitsOnly(value);
    }

    setFormData((prev) => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Имя обязательно';
    } else if (!isValidName(formData.username)) {
      newErrors.username = 'Только буквы и пробелы, без цифр';
    }

    if (!formData.user_password.trim()) {
      newErrors.user_password = 'Пароль обязателен';
    } else if (formData.user_password.length < 6) {
      newErrors.user_password = 'Минимум 6 символов';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Введите корректный email (с символом @ и доменом)';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Укажите телефон';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Ровно 11 цифр (например 9123456789)';
    }

    if (formData.user_password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError('');
      const userData = {
        username: formData.username.trim(),
        user_password: formData.user_password,
        email: formData.email.trim(),
        phone: formData.phone,
        roleId: 2,
      };
      await registerUser(userData);
      alert('Регистрация успешна! Войдите в систему.');
      if (onSuccess) onSuccess();
      setFormData({ username: '', user_password: '', confirmPassword: '', email: '', phone: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-form">
      <h2>Регистрация</h2>
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Имя (только буквы):</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={errors.username ? 'error' : ''}
            placeholder="Иван Иванов"
            maxLength={100}
          />
          {errors.username && <span className="field-error">{errors.username}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email (обязательно с @):</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
            placeholder="example@mail.ru"
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="user_password">Пароль (мин. 6 символов):</label>
          <input
            type="password"
            id="user_password"
            name="user_password"
            value={formData.user_password}
            onChange={handleChange}
            className={errors.user_password ? 'error' : ''}
            placeholder="Пароль"
          />
          {errors.user_password && <span className="field-error">{errors.user_password}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Телефон (только 11 цифр):</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={errors.phone ? 'error' : ''}
            placeholder="9123456789"
            inputMode="numeric"
            maxLength={11}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Подтвердите пароль:</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={errors.confirmPassword ? 'error' : ''}
            placeholder="Повторите пароль"
          />
          {errors.confirmPassword && (
            <span className="field-error">{errors.confirmPassword}</span>
          )}
        </div>

        <button type="submit" className="form-btn" disabled={loading}>
          {loading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
}

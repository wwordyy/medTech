import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { isValidEmail } from '../utils/validation.js';

export default function LoginForm({ onForgotPassword }) {
  const [formData, setFormData] = useState({ email: '', user_password: '' });
  const [errors, setErrors] = useState({});
  const { login, loading, error, clearError } = useApp();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Укажите email';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Email должен содержать @ и домен (например user@mail.ru)';
    }
    if (!formData.user_password.trim()) {
      newErrors.user_password = 'Укажите пароль';
    } else if (formData.user_password.length < 6) {
      newErrors.user_password = 'Пароль не менее 6 символов';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      clearError();
      await login(formData.email.trim(), formData.user_password);
    } catch (err) {}
  };

  return (
    <div className="login-form">
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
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
          <label htmlFor="user_password">Пароль:</label>
          <input
            type="password"
            id="user_password"
            name="user_password"
            value={formData.user_password}
            onChange={handleChange}
            className={errors.user_password ? 'error' : ''}
            placeholder="Пароль"
          />
          {errors.user_password && (
            <span className="field-error">{errors.user_password}</span>
          )}
        </div>

        <button type="submit" className="form-btn" disabled={loading}>
          {loading ? 'Вход...' : 'Войти'}
        </button>

        <div className="forgot-password-link">
          <button
            type="button"
            className="link-btn"
            onClick={onForgotPassword}
          >
            Забыли пароль?
          </button>
        </div>
      </form>
    </div>
  );
}

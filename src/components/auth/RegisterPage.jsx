import { useState } from 'react';
import { auth } from '../../api/api';
import { validEmail, validPhone } from '../../utils/validation';
import { filterPhone } from '../../utils/validation';
import './Auth.css';

export default function RegisterPage({ onBack }) {
  const [form, setForm] = useState({
    name: '', surname: '', middle_name: '', phone: '',
    login: '', password: '', email: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (field, value) => {
    if (field === 'phone') value = filterPhone(value);
    setForm((f) => ({ ...f, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.surname.trim() || !form.login.trim() || !form.password) {
      setError('Заполните имя, фамилию, логин и пароль');
      return;
    }
    if (!/^[а-яёА-ЯЁa-zA-Z\s\-]+$/.test(form.name)) {
      setError('Имя: только буквы');
      return;
    }
    if (!/^[а-яёА-ЯЁa-zA-Z\s\-]+$/.test(form.surname)) {
      setError('Фамилия: только буквы');
      return;
    }
    if (form.email && !validEmail(form.email)) {
      setError('Email должен содержать @');
      return;
    }
    if (form.phone && !validPhone(form.phone)) {
      setError('Телефон: +7 и 11 цифр (например +79161234567)');
      return;
    }
    setLoading(true);
    try {
      await auth.register(form);
      setSuccess(true);
      setTimeout(() => onBack && onBack(), 1500);
    } catch (e) {
      setError(e.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="auth-success-msg">Регистрация успешна. Войдите в систему.</p>
          <button type="button" className="auth-link" onClick={onBack}>Вернуться к входу</button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <h2 className="auth-title">Регистрация</h2>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          <label>Имя *</label>
          <input value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
          <label>Фамилия *</label>
          <input value={form.surname} onChange={(e) => handleChange('surname', e.target.value)} required />
          <label>Отчество</label>
          <input value={form.middle_name} onChange={(e) => handleChange('middle_name', e.target.value)} />
          <label>Телефон (+7...)</label>
          <input value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} placeholder="+79161234567" />
          <label>Логин *</label>
          <input value={form.login} onChange={(e) => handleChange('login', e.target.value)} required />
          <label>Пароль *</label>
          <input type="password" value={form.password} onChange={(e) => handleChange('password', e.target.value)} required />
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} placeholder="user@mail.ru" />
          <button type="submit" disabled={loading} className="auth-btn">Зарегистрироваться</button>
        </form>
        <button type="button" className="auth-link" onClick={onBack}>Назад к входу</button>
      </div>
    </div>
  );
}

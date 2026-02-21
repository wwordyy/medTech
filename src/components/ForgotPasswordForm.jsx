import { useState } from 'react';
import { setPasswordByEmail } from '../api/auth';
import { isValidEmail } from '../utils/validation';

export default function ForgotPasswordForm({ onBack }) {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Укажите email');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Введите корректный email (с символом @ и доменом)');
      return;
    }
    if (!newPassword) {
      setError('Введите новый пароль');
      return;
    }
    if (newPassword.length < 6) {
      setError('Пароль не менее 6 символов');
      return;
    }
    if (newPassword !== repeatPassword) {
      setError('Пароли не совпадают');
      return;
    }

    try {
      setLoading(true);
      await setPasswordByEmail(email, newPassword);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="login-form">
        <div className="success-message">
          Пароль успешно изменён. Войдите с новым паролем.
        </div>
        <button type="button" className="form-btn" onClick={onBack}>
          Войти
        </button>
      </div>
    );
  }

  return (
    <div className="login-form">
      <h2>Восстановление пароля</h2>
      <p className="form-hint">Введите email и новый пароль. Данные в базе будут обновлены.</p>
      {error && <div className="error-message">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="forgot-email">Email:</label>
          <input
            type="email"
            id="forgot-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@mail.ru"
          />
        </div>
        <div className="form-group">
          <label htmlFor="forgot-new-pwd">Новый пароль (мин. 6 символов):</label>
          <input
            type="password"
            id="forgot-new-pwd"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Новый пароль"
            minLength={6}
          />
        </div>
        <div className="form-group">
          <label htmlFor="forgot-repeat-pwd">Повторите новый пароль:</label>
          <input
            type="password"
            id="forgot-repeat-pwd"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            placeholder="Повторите пароль"
          />
        </div>
        <button type="submit" className="form-btn" disabled={loading}>
          {loading ? 'Сохранение...' : 'Обновить пароль'}
        </button>
        <button type="button" className="form-btn secondary" onClick={onBack} style={{ marginTop: '0.5rem' }}>
          Назад к входу
        </button>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

export default function LoginPage({ onShowRegister }) {
  const { login, loading, error } = useAuth();
  const [loginVal, setLoginVal] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginVal.trim()) return;
    try {
      await login(loginVal.trim(), password);
    } catch {}
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">МедТехУчет</h1>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          <label>Логин</label>
          <input
            type="text"
            placeholder="Логин"
            value={loginVal}
            onChange={(e) => setLoginVal(e.target.value)}
            required
            autoComplete="username"
          />
          <label>Пароль</label>
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <button type="submit" disabled={loading} className="auth-btn">
            Войти
          </button>
        </form>
        {onShowRegister && (
          <button type="button" className="auth-link" onClick={onShowRegister}>
            Зарегистрироваться
          </button>
        )}
      </div>
    </div>
  );
}

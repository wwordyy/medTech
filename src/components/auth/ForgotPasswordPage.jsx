import { useState } from 'react';
import { auth } from '../../api/api';
import { validEmail } from '../../utils/validation';
import './Auth.css';

const steps = { email: 0, code: 1, password: 2 };

export default function ForgotPasswordPage({ onBack }) {
  const [step, setStep] = useState(steps.email);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    if (!validEmail(email)) {
      setError('Введите корректный email с символом @ (например user@mail.ru)');
      return;
    }
    setLoading(true);
    try {
      await auth.sendCode(email);
      setStep(steps.code);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (i, v) => {
    const next = [...code];
    next[i] = v.slice(-1);
    setCode(next);
  };

  const handleConfirmCode = (e) => {
    e.preventDefault();
    setStep(steps.password);
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('Пароль не менее 6 символов');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    setLoading(true);
    try {
      await auth.confirmReset(email, code.join(''), newPassword);
      onBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === steps.email) {
    return (
      <div className="auth-page">
        <div className="auth-card auth-card-wide">
          <div className="auth-header">
            <span className="auth-icon">✉</span>
            <h2>Восстановление доступа</h2>
          </div>
          <form onSubmit={handleSendCode} className="auth-form">
            {error && <div className="auth-error">{error}</div>}
            <label>Email (обязательно с @)</label>
            <input type="email" placeholder="director@mastersklad.ru" value={email} onChange={(e) => setEmail(e.target.value)} required pattern="[^@]+@[^@]+" title="Email должен содержать @" />
            <button type="submit" disabled={loading} className="auth-btn">отправить код</button>
          </form>
          <button type="button" className="auth-link" onClick={onBack}>Назад</button>
        </div>
      </div>
    );
  }

  if (step === steps.code) {
    return (
      <div className="auth-page">
        <div className="auth-card auth-card-wide">
          <div className="auth-header">
            <span className="auth-icon">✉</span>
            <h2>Восстановление доступа</h2>
          </div>
          <p className="auth-subtitle">Введите 6-значный код</p>
          <form onSubmit={handleConfirmCode} className="auth-form code-form">
            <div className="code-inputs">
              {code.map((v, i) => (
                <input key={i} type="text" inputMode="numeric" maxLength={1} value={v} onChange={(e) => handleCodeChange(i, e.target.value)} className="code-input" />
              ))}
            </div>
            <button type="submit" className="auth-btn">Подтвердить</button>
          </form>
          <button type="button" className="auth-link" onClick={() => setStep(steps.email)}>Назад</button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-success-msg">
          <span className="auth-check">✓</span>
          Код подтверждён
        </div>
        <form onSubmit={handleSetPassword} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          <label>Новый пароль:</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
          <label>Подтвердите пароль:</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} />
          <button type="submit" disabled={loading} className="auth-btn">ВОЙТИ</button>
        </form>
      </div>
    </div>
  );
}

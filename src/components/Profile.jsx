import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { getUserOrders, getAllOrders, updateOrderStatus, deleteOrder } from '../api/orders.js';
import { getUserProfile, updateUserProfile, changeUserPassword } from '../api/users.js';
import { onlyLettersSpaces, phoneDigitsOnly, isValidEmail, isValidPhone, isValidName } from '../utils/validation';

export default function Profile() {
  const { user, isAdmin } = useApp();
  const userId = user?.userId || user?.id_users;

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  const [profile, setProfile] = useState({ username: '', email: '', phone: '', default_address: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '', new_password_repeat: '' });
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    // Load orders
    (async () => {
      try {
        setOrdersLoading(true);
        setOrdersError('');
        // Если администратор, загружаем все заказы, иначе только свои
        const adminStatus = isAdmin();
        const list = adminStatus ? await getAllOrders(userId) : await getUserOrders(userId);
        setOrders(list);
      } catch (e) {
        setOrdersError(e.message);
      } finally {
        setOrdersLoading(false);
      }
    })();

    // Load profile
    (async () => {
      try {
        setProfileLoading(true);
        setProfileError('');
        const p = await getUserProfile(userId);
        setProfile({
          username: p.username || '',
          email: p.email || '',
          phone: p.phone || '',
          default_address: p.default_address || ''
        });
      } catch (e) {
        setProfileError(e.message);
      } finally {
        setProfileLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
    if (name === 'username') newValue = onlyLettersSpaces(value);
    if (name === 'phone') newValue = phoneDigitsOnly(value);
    setProfile(prev => ({ ...prev, [name]: newValue }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profile.username.trim()) {
      setProfileError('Укажите имя (только буквы)');
      return;
    }
    if (!isValidName(profile.username)) {
      setProfileError('Имя: только буквы и пробелы');
      return;
    }
    if (!profile.email.trim()) {
      setProfileError('Укажите email');
      return;
    }
    if (!isValidEmail(profile.email)) {
      setProfileError('Email должен содержать @ и домен');
      return;
    }
    if (profile.phone && !isValidPhone(profile.phone)) {
      setProfileError('Телефон: ровно 11 цифр');
      return;
    }
    try {
      setProfileLoading(true);
      setProfileMsg('');
      setProfileError('');
      const res = await updateUserProfile(userId, profile);
      setProfileMsg('Данные сохранены');
      // sync potentially normalized data
      if (res?.user) {
        setProfile({
          username: res.user.username || '',
          email: res.user.email || '',
          phone: res.user.phone || '',
          default_address: res.user.default_address || ''
        });
      }
    } catch (e) {
      setProfileError(e.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePwdChange = (e) => {
    const { name, value } = e.target;
    setPwdForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePwdSave = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdError('');
    if (!pwdForm.current_password || !pwdForm.new_password) {
      setPwdError('Заполните все поля');
      return;
    }
    if (pwdForm.new_password.length < 6) {
      setPwdError('Новый пароль не менее 6 символов');
      return;
    }
    if (pwdForm.new_password !== pwdForm.new_password_repeat) {
      setPwdError('Новые пароли не совпадают');
      return;
    }
    try {
      setPwdLoading(true);
      await changeUserPassword(userId, pwdForm.current_password, pwdForm.new_password);
      setPwdMsg('Пароль обновлён');
      setPwdForm({ current_password: '', new_password: '', new_password_repeat: '' });
    } catch (e) {
      setPwdError(e.message);
    } finally {
      setPwdLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus, userId);
      // Обновляем список заказов
      const list = isAdmin() ? await getAllOrders(userId) : await getUserOrders(userId);
      setOrders(list);
      alert('Статус заказа обновлен');
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!confirm('Вы уверены, что хотите удалить этот заказ?')) return;
    try {
      await deleteOrder(orderId, userId);
      // Обновляем список заказов
      const list = isAdmin() ? await getAllOrders(userId) : await getUserOrders(userId);
      setOrders(list);
      alert('Заказ удален');
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="profile">
      <div className="profile-sections" style={{ display: 'grid', gap: 24 }}>
        <section>
          <h3>{isAdmin() ? 'Все заказы' : 'Мои заказы'}</h3>
          {ordersLoading && <p>Загрузка...</p>}
          {ordersError && <p className="error-message">{ordersError}</p>}
          {!ordersLoading && !ordersError && (
            orders.length === 0 ? (
              <p>Заказов ещё нет</p>
            ) : (
              <ul className="orders-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {orders.map(o => (
                  <li key={o.id_orders} className="order-item" style={{ padding: '12px 0', borderBottom: '1px solid #eee' }}>
                    <div><strong>Дата:</strong> {new Date(o.created_at).toLocaleString()}</div>
                    {isAdmin() && o.username && (
                      <div><strong>Пользователь:</strong> {o.username}</div>
                    )}
                    <div><strong>Адрес доставки:</strong> {o.country}, {o.city}, {o.address}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <strong>Статус:</strong>
                      {isAdmin() ? (
                        <select
                          value={o.status || 'pending'}
                          onChange={(e) => handleStatusChange(o.id_orders, e.target.value)}
                          style={{ padding: '5px', borderRadius: '4px' }}
                        >
                          <option value="pending">Ожидает</option>
                          <option value="processing">В обработке</option>
                          <option value="shipped">Отправлен</option>
                          <option value="delivered">Доставлен</option>
                          <option value="cancelled">Отменен</option>
                        </select>
                      ) : (
                        <span>{o.status}</span>
                      )}
                    </div>
                    {o.delivery_date && (
                      <div><strong>Дата доставки:</strong> {new Date(o.delivery_date).toLocaleDateString()}</div>
                    )}
                    <div><strong>Сумма:</strong> {Number(o.total_price || 0).toFixed(2)} ₽</div>
                    <div><strong>Позиций:</strong> {o.items_count}</div>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDeleteOrder(o.id_orders)}
                        style={{
                          backgroundColor: '#f44336',
                          color: 'white',
                          border: 'none',
                          padding: '8px 15px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          marginTop: '10px'
                        }}
                      >
                        Удалить заказ
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )
          )}
        </section>

        <section>
          <h3>Личные данные</h3>
          {profileError && <div className="error-message">{profileError}</div>}
          {profileMsg && <div className="success-message">{profileMsg}</div>}
          <form onSubmit={handleProfileSave} className="profile-form" style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
            <label>
              ФИО
              <input name="username" value={profile.username} onChange={handleProfileChange} placeholder="Введите ФИО" />
            </label>
            <label>
              Email
              <input name="email" type="email" value={profile.email} onChange={handleProfileChange} placeholder="Введите email" />
            </label>
            <label>
              Телефон
              <input name="phone" value={profile.phone} onChange={handleProfileChange} placeholder="9123456789 (11 цифр)" maxLength={11} inputMode="numeric" />
            </label>
            <label>
              Адрес по умолчанию
              <input name="default_address" value={profile.default_address} onChange={handleProfileChange} placeholder="Город, улица, дом" />
            </label>
            <button type="submit" disabled={profileLoading}>{profileLoading ? 'Сохранение...' : 'Сохранить'}</button>
          </form>
        </section>

        <section>
          <h3>Смена пароля</h3>
          {pwdError && <div className="error-message">{pwdError}</div>}
          {pwdMsg && <div className="success-message">{pwdMsg}</div>}
          <form onSubmit={handlePwdSave} style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
            <label>
              Текущий пароль
              <input name="current_password" type="password" value={pwdForm.current_password} onChange={handlePwdChange} />
            </label>
            <label>
              Новый пароль
              <input name="new_password" type="password" value={pwdForm.new_password} onChange={handlePwdChange} />
            </label>
            <label>
              Повторите новый пароль
              <input name="new_password_repeat" type="password" value={pwdForm.new_password_repeat} onChange={handlePwdChange} />
            </label>
            <button type="submit" disabled={pwdLoading}>{pwdLoading ? 'Сохранение...' : 'Обновить пароль'}</button>
          </form>
        </section>
      </div>
    </div>
  );
}



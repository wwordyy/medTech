import { useAuth } from '../context/AuthContext';
import { hasMenuAccess } from '../utils/permissions';
import './Pages.css';

export default function DashboardPage({ setView }) {
  const { user } = useAuth();
  const roleName = user?.roleName || '';

  return (
    <div className="dashboard-page">
      <div className="dashboard-cards">
        {hasMenuAccess(roleName, 'service') && (
          <button type="button" className="dashboard-card" onClick={() => setView && setView('service')}>
            <span className="dashboard-card-icon">🛠</span>
            <h3>ТО и Ремонты</h3>
            <p>Обслуживание и ремонты оборудования</p>
          </button>
        )}
        {hasMenuAccess(roleName, 'equipment') && (
          <button type="button" className="dashboard-card" onClick={() => setView && setView('equipment')}>
            <span className="dashboard-card-icon">🔧</span>
            <h3>Список техники</h3>
            <p>Учёт медицинского оборудования</p>
          </button>
        )}
        {hasMenuAccess(roleName, 'orders') && (
          <button type="button" className="dashboard-card dashboard-card-wide" onClick={() => setView && setView('orders')}>
            <span className="dashboard-card-icon">📋</span>
            <h3>История заказов</h3>
            <p>Заказы на поставку оборудования</p>
          </button>
        )}
      </div>
    </div>
  );
}

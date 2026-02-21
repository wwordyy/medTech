import { useAuth } from '../../context/AuthContext';
import { hasMenuAccess } from '../../utils/permissions';
import './Sidebar.css';

const nav = [
  { id: 'dashboard', icon: '⊕', label: 'Главная' },
  { id: 'equipment', icon: '🔧', label: 'Оборудование' },
  { id: 'clients', icon: '👥', label: 'Клиенты' },
  { id: 'orders', icon: '📋', label: 'Заказы' },
  { id: 'service', icon: '🛠', label: 'Обслуживание и ремонты' },
  { id: 'reports', icon: '📊', label: 'Отчёты' },
  { id: 'settings', icon: '⚙', label: 'Настройки' },
];

export default function Sidebar({ current, onChange }) {
  const { user } = useAuth();
  const roleName = user?.roleName || '';
  const visible = nav.filter(({ id }) => hasMenuAccess(roleName, id));

  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <span className="sidebar-user-icon">👤</span>
        <span className="sidebar-user-login">{user?.login || ''}</span>
        <span className="sidebar-user-role">{user?.roleName || ''}</span>
      </div>
      <nav className="sidebar-nav">
        {visible.map(({ id, icon, label }) => (
          <button
            key={id}
            type="button"
            className={'sidebar-link' + (current === id ? ' active' : '')}
            onClick={() => onChange(id)}
            title={label}
          >
            <span className="sidebar-icon">{icon}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

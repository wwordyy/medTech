import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import './Layout.css';

export default function Layout({ view, onViewChange, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <Sidebar current={view} onChange={onViewChange} />
      <main className="layout-main">
        {user && (
          <header className="layout-header">
            <span className="layout-title">МедТехУчет</span>
            <div className="layout-user">
              <span className="layout-user-info">{user.login} — {user.roleName}</span>
              <button type="button" onClick={logout} className="layout-logout">Выйти</button>
            </div>
          </header>
        )}
        <div className="layout-content">
          {children}
        </div>
      </main>
    </div>
  );
}

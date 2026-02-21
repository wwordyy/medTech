import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employees } from '../api/api';
import { hasMenuAccess, ROLES_LIST } from '../utils/permissions';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

const MENU_LABELS = {
  dashboard: 'Главная',
  equipment: 'Оборудование',
  clients: 'Клиенты',
  orders: 'Заказы',
  service: 'Обслуживание',
  reports: 'Отчёты',
  settings: 'Настройки',
};

export default function SettingsPage() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState({}); // employee_id -> role
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState('');

  const isAdmin = user?.roleName === 'Администратор';

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    setLoading(true);
    employees
      .list()
      .then((data) => {
        if (!cancelled) setList(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setList([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [isAdmin]);

  const handleRoleChange = (employeeId, role) => {
    setEditingRole((prev) => ({ ...prev, [employeeId]: role }));
    setError('');
  };

  const saveRole = async (emp) => {
    const newRole = editingRole[emp.employee_id] ?? emp.role;
    if (newRole === emp.role) {
      setEditingRole((prev) => {
        const next = { ...prev };
        delete next[emp.employee_id];
        return next;
      });
      return;
    }
    setSaving(emp.employee_id);
    setError('');
    try {
      await employees.update(emp.employee_id, { role: newRole });
      setList((prev) => prev.map((e) => (e.employee_id === emp.employee_id ? { ...e, role: newRole } : e)));
      setEditingRole((prev) => {
        const next = { ...prev };
        delete next[emp.employee_id];
        return next;
      });
    } catch (e) {
      setError(e.message || 'Ошибка сохранения');
    } finally {
      setSaving(null);
    }
  };

  if (!isAdmin) {
    return (
      <PageCard title="Настройки" icon="⚙">
        <p className="muted">Доступ к настройкам только у администратора.</p>
      </PageCard>
    );
  }

  return (
    <PageCard title="Настройки" icon="⚙">
      <div className="settings-blocks">
        <div className="settings-block">
          <h4>Роли и доступ</h4>
          <p className="muted">Назначьте роль сотруднику. От роли зависит доступ к разделам системы (меню и права).</p>
          {error && <div className="auth-error" style={{ marginBottom: '0.75rem' }}>{error}</div>}
          {loading ? (
            <div className="loading">Загрузка...</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Логин</th>
                    <th>ФИО</th>
                    <th>Роль</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((emp) => {
                    const currentRole = editingRole[emp.employee_id] ?? emp.role;
                    const changed = currentRole !== emp.role;
                    const isSaving = saving === emp.employee_id;
                    return (
                      <tr key={emp.employee_id}>
                        <td>{emp.login}</td>
                        <td>{[emp.surname, emp.name, emp.middle_name].filter(Boolean).join(' ')}</td>
                        <td>
                          <select
                            className="filter-select"
                            value={currentRole}
                            onChange={(e) => handleRoleChange(emp.employee_id, e.target.value)}
                          >
                            {ROLES_LIST.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          {changed && (
                            <button
                              type="button"
                              className="btn-primary"
                              disabled={isSaving}
                              onClick={() => saveRole(emp)}
                            >
                              {isSaving ? 'Сохранение...' : 'Сохранить'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="settings-block">
          <h4>Доступ по ролям</h4>
          <p className="muted">Какие разделы видны каждой роли (только просмотр или редактирование задаётся в коде).</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Раздел</th>
                  {ROLES_LIST.map((r) => (
                    <th key={r}>{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(MENU_LABELS).map(([menuId, label]) => (
                  <tr key={menuId}>
                    <td>{label}</td>
                    {ROLES_LIST.map((role) => (
                      <td key={role}>{hasMenuAccess(role, menuId) ? '✓' : '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="settings-block">
          <h4>Журнал действий</h4>
          <p className="muted">Поиск по журналу действий пользователей.</p>
          <div className="settings-placeholder">
            <input type="text" placeholder="Поиск..." className="search-input" style={{ width: '100%' }} />
          </div>
        </div>
      </div>
    </PageCard>
  );
}

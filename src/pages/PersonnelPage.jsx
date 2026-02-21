import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employees, roles } from '../api/api';
import { filterLettersOnly, filterPhone, validEmail, validPhone } from '../utils/validation';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

export default function PersonnelPage() {
  const { can } = useAuth();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ last_name: '', first_name: '', middle_name: '', email: '', password: '', position: '', role_id: '', phone: '' });
  const [rolesList, setRolesList] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await employees.list(search || undefined);
      setList(Array.isArray(data) ? data : []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => {
    roles.list()
      .then((data) => setRolesList(Array.isArray(data) ? data : []))
      .catch(() => setRolesList([]));
  }, []);

  const handleSave = async () => {
    if (!validEmail(form.email)) {
      alert('Email должен содержать символ @ (например user@mail.ru).');
      return;
    }
    if (form.phone && !validPhone(form.phone)) {
      alert('Телефон должен начинаться с +7 и содержать 11 цифр (например +79161234567).');
      return;
    }
    try {
      const payload = {
        last_name: form.last_name,
        first_name: form.first_name,
        middle_name: form.middle_name || null,
        email: form.email,
        password: editing ? undefined : (form.password || '123456'),
        position: form.position || null,
        role_id: form.role_id ? parseInt(form.role_id) : null,
        phone: form.phone || null,
      };
      if (editing) {
        if (form.password) payload.password = form.password;
        await employees.update(editing.id_employee_int, payload);
      } else {
        if (!form.password) payload.password = '123456';
        await employees.create(payload);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ last_name: '', first_name: '', middle_name: '', email: '', password: '', position: '', role_id: '', phone: '' });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const formatPhoneForInput = (v) => {
    if (!v) return '';
    const s = String(v).replace(/\s/g, '');
    if (s.startsWith('+7')) return s.slice(0, 12);
    if (s.startsWith('7') && s.length === 11) return '+7' + s.slice(1);
    if (s.startsWith('8') && s.length === 11) return '+7' + s.slice(1);
    return s;
  };

  const handleEdit = (emp) => {
    setEditing(emp);
    setForm({
      last_name: emp.last_name || '',
      first_name: emp.first_name || '',
      middle_name: emp.middle_name || '',
      email: emp.email || '',
      password: '',
      position: emp.position || '',
      role_id: emp.role_id ?? '',
      phone: formatPhoneForInput(emp.phone),
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить сотрудника?')) return;
    try {
      await employees.delete(id);
      load();
      if (editing?.id_employee_int === id) { setShowForm(false); setEditing(null); }
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Сотрудники" icon="👤">
      <div className="search-row">
        <input type="text" placeholder="Поиск" value={search} onChange={(e) => setSearch(e.target.value)} />
        <span>🔍</span>
        {can('managePersonnel') && <button type="button" className="btn-add" onClick={() => { setShowForm(true); setEditing(null); setForm({ last_name: '', first_name: '', middle_name: '', email: '', password: '', position: '', role_id: '', phone: '' }); }}>Добавить</button>}
      </div>

      {showForm && can('managePersonnel') && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование сотрудника' : 'Добавить сотрудника'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Фамилия (только буквы)</label>
              <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: filterLettersOnly(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Имя (только буквы)</label>
              <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: filterLettersOnly(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Отчество (только буквы)</label>
              <input value={form.middle_name} onChange={(e) => setForm({ ...form, middle_name: filterLettersOnly(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Телефон (+7 и 10 цифр)</label>
              <input
                type="tel"
                placeholder="+79161234567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: filterPhone(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>Эл. почта (обязательно с @)</label>
              <input type="email" placeholder="user@mastersklad.ru" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required disabled={!!editing} pattern="[^@]+@[^@]+" title="Введите email с символом @" />
            </div>
            <div className="form-group">
              <label>Пароль {editing && '(оставьте пустым, чтобы не менять)'}</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={editing ? '••••••' : ''} minLength={editing ? 0 : 6} />
            </div>
            <div className="form-group">
              <label>Должность</label>
              <input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Роль</label>
              <select value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })} required>
                <option value="">— Выберите роль —</option>
                {rolesList.map((r) => (
                  <option key={r.id_role_int} value={r.id_role_int}>{r.name}</option>
                ))}
              </select>
              <span className="form-hint">Определяет доступ: Администратор — всё, Менеджер — договоры и услуги, Директор — только отчёты</span>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={handleSave}>Сохранить</button>
            <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditing(null); }}>Отмена</button>
          </div>
        </div>
      )}

      <div className="list-cards">
        {loading ? <p className="loading">Загрузка...</p> : list.map((e) => (
          <div key={e.id_employee_int} className="employee-row">
            <div className="col">{e.last_name} {e.first_name} {e.middle_name}</div>
            <div className="col muted">{e.phone ? (String(e.phone).startsWith('+') ? e.phone : '+7' + String(e.phone).replace(/^[78]?7?/, '').slice(-10)) : '—'}</div>
            <div className="col muted">{e.role_name || e.position || '-'}</div>
            <div className="card-actions">
              {can('managePersonnel') && <button type="button" className="btn-icon" onClick={() => handleEdit(e)}>✏️</button>}
              {can('managePersonnel') && <button type="button" className="btn-icon danger" onClick={() => handleDelete(e.id_employee_int)}>🗑️</button>}
            </div>
          </div>
        ))}
        {!loading && list.length === 0 && <p className="empty">Нет сотрудников</p>}
      </div>
    </PageCard>
  );
}

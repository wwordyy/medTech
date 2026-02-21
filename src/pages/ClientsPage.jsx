import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { canEdit } from '../utils/permissions';
import { clients } from '../api/api';
import { filterLettersOnly, filterPhone, validEmail, validPhone } from '../utils/validation';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

export default function ClientsPage() {
  const { user } = useAuth();
  const canModify = canEdit(user?.roleName, 'clients');
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    organization_name: '', contact_person: '', phone: '', email: '', address: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await clients.list(search || undefined);
      setList(Array.isArray(data) ? data : []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);

  const resetForm = () => {
    setForm({ organization_name: '', contact_person: '', phone: '', email: '', address: '' });
    setEditing(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!form.organization_name.trim()) { alert('Введите название клиники'); return; }
    if (form.contact_person && !/^[а-яёА-ЯЁa-zA-Z\s\-]+$/.test(form.contact_person)) { alert('Контактное лицо: только буквы'); return; }
    if (form.phone && !validPhone(form.phone)) { alert('Телефон: +7 и 11 цифр (например +79161234567)'); return; }
    if (form.email && !validEmail(form.email)) { alert('Email должен содержать @'); return; }
    try {
      if (editing) await clients.update(editing.clients_id, form);
      else await clients.create(form);
      resetForm();
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = (row) => {
    setEditing(row);
    setForm({
      organization_name: row.organization_name || '',
      contact_person: row.contact_person || '',
      phone: row.phone ? (String(row.phone).startsWith('+7') ? row.phone : '+7' + String(row.phone).replace(/\D/g, '').slice(-10)) : '',
      email: row.email || '',
      address: row.address || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить клиента?')) return;
    try {
      await clients.delete(id);
      load();
      if (editing?.clients_id === id) resetForm();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Клиенты" icon="👥">
      <div className="page-actions-row">
        <div className="search-wrap">
          <input
            type="text"
            placeholder="Поиск (название, контакт, email, телефон)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        {canModify && <button type="button" className="btn-add" onClick={() => { setEditing(null); setForm({ organization_name: '', contact_person: '', phone: '', email: '', address: '' }); setShowForm(true); }}>Добавить клиента</button>}
      </div>

      {showForm && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование клиента' : 'Новый клиент'}</h3>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Название клиники *</label>
              <input value={form.organization_name} onChange={(e) => setForm((f) => ({ ...f, organization_name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Контактное лицо (только буквы)</label>
              <input value={form.contact_person} onChange={(e) => setForm((f) => ({ ...f, contact_person: filterLettersOnly(e.target.value) }))} />
            </div>
            <div className="form-group">
              <label>Телефон (+7, 11 цифр)</label>
              <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: filterPhone(e.target.value) }))} placeholder="+79161234567" />
            </div>
            <div className="form-group">
              <label>Email (обязательно @)</label>
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="user@mail.ru" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Адрес</label>
              <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={handleSave}>Сохранить</button>
            <button type="button" className="btn-secondary" onClick={resetForm}>Отмена</button>
          </div>
        </div>
      )}

      {loading ? <p className="loading">Загрузка...</p> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Название клиники</th>
                <th>Контактное лицо</th>
                <th>Телефон</th>
                <th>Email</th>
                <th>Адрес</th>
                {canModify && <th>Действия</th>}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={canModify ? 6 : 5} className="empty">Нет данных</td></tr>
              ) : (
                list.map((row) => (
                  <tr key={row.clients_id}>
                    <td>{row.organization_name}</td>
                    <td>{row.contact_person || '—'}</td>
                    <td>{row.phone || '—'}</td>
                    <td>{row.email || '—'}</td>
                    <td>{row.address || '—'}</td>
                    {canModify && (
                      <td>
                        <button type="button" className="btn-icon" onClick={() => handleEdit(row)} title="Редактировать">✏️</button>
                        <button type="button" className="btn-icon danger" onClick={() => handleDelete(row.clients_id)} title="Удалить">🗑️</button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </PageCard>
  );
}

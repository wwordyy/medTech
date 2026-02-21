import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { services } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

export default function ServicesPage() {
  const { can } = useAuth();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '' });

  const load = async () => {
    setLoading(true);
    try {
      const data = await services.list(search || undefined);
      setList(Array.isArray(data) ? data : []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);

  const handleSave = async () => {
    try {
      if (editing) {
        await services.update(editing.id_service_int, form);
      } else {
        await services.create(form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ name: '', description: '', price: '' });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = (s) => {
    setEditing(s);
    setForm({ name: s.name || '', description: s.description || '', price: s.price ?? '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить услугу?')) return;
    try {
      await services.delete(id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Дополнительные услуги" icon="💼">
      <div className="search-row">
        <input type="text" placeholder="Поиск" value={search} onChange={(e) => setSearch(e.target.value)} />
        <span>🔍</span>
        {can('manageServices') && <button type="button" className="btn-add" onClick={() => { setShowForm(true); setEditing(null); setForm({ name: '', description: '', price: '' }); }}>Добавить</button>}
      </div>

      {showForm && can('manageServices') && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование услуги' : 'Добавить услугу'}</h3>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Название услуги</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Описание</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="form-group">
              <label>Стоимость</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={handleSave}>Сохранить</button>
            <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditing(null); }}>Отмена</button>
          </div>
        </div>
      )}

      <div className="services-table">
        {loading ? <p className="loading">Загрузка...</p> : list.map((s, i) => (
          <div key={s.id_service_int} className="service-row">
            <div className="col" style={{ width: 40 }}>{i + 1}</div>
            <div className="col">{s.name}</div>
            <div className="col muted">{s.description}</div>
            <div className="col">{Number(s.price || 0).toLocaleString('ru-RU')}</div>
            <div className="card-actions">
              {can('manageServices') && <button type="button" className="btn-icon" onClick={() => handleEdit(s)}>✏️</button>}
              {can('manageServices') && <button type="button" className="btn-icon danger" onClick={() => handleDelete(s.id_service_int)}>🗑️</button>}
            </div>
          </div>
        ))}
        {!loading && list.length === 0 && <p className="empty">Нет услуг</p>}
      </div>
    </PageCard>
  );
}

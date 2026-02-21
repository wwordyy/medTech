import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { canEdit } from '../utils/permissions';
import { equipment } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

const STATUS_OPTIONS = ['в работе', 'на обслуживании', 'в ремонте'];

export default function EquipmentPage() {
  const { user } = useAuth();
  const canModify = canEdit(user?.roleName, 'equipment');
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', model: '', manufacturer: '', delivery_date: '', warranty_end_date: '', status: 'в работе', serial_number: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await equipment.list({ search: search || undefined, status: statusFilter || undefined });
      setList(Array.isArray(data) ? data : []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const resetForm = () => {
    setForm({ name: '', model: '', manufacturer: '', delivery_date: '', warranty_end_date: '', status: 'в работе', serial_number: '' });
    setEditing(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { alert('Введите название'); return; }
    try {
      if (editing) await equipment.update(editing.equipment_id, form);
      else await equipment.create(form);
      resetForm();
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || '',
      model: row.model || '',
      manufacturer: row.manufacturer || '',
      delivery_date: row.delivery_date ? row.delivery_date.slice(0, 10) : '',
      warranty_end_date: row.warranty_end_date ? row.warranty_end_date.slice(0, 10) : '',
      status: row.status || 'в работе',
      serial_number: row.serial_number != null ? String(row.serial_number) : '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить оборудование?')) return;
    try {
      await equipment.delete(id);
      load();
      if (editing?.equipment_id === id) resetForm();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Оборудование" icon="🔧">
      <div className="page-actions-row">
        <div className="search-wrap">
          <input
            type="text"
            placeholder="Поиск по названию, модели, серийному номеру"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
          <option value="">Все статусы</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {canModify && (
          <button type="button" className="btn-add" onClick={() => { setEditing(null); setForm({ name: '', model: '', manufacturer: '', delivery_date: '', warranty_end_date: '', status: 'в работе', serial_number: '' }); setShowForm(true); }}>
            Добавить
          </button>
        )}
      </div>

      {showForm && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование' : 'Новое оборудование'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Название *</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Модель</label>
              <input value={form.model} onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Производитель</label>
              <input value={form.manufacturer} onChange={(e) => setForm((f) => ({ ...f, manufacturer: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Серийный номер</label>
              <input value={form.serial_number} onChange={(e) => setForm((f) => ({ ...f, serial_number: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Дата поставки</label>
              <input type="date" value={form.delivery_date} onChange={(e) => setForm((f) => ({ ...f, delivery_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Гарантийный срок (дата окончания)</label>
              <input type="date" value={form.warranty_end_date} onChange={(e) => setForm((f) => ({ ...f, warranty_end_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Текущий статус</label>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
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
                <th>Название</th>
                <th>Модель</th>
                <th>Серийный номер</th>
                <th>Дата поставки</th>
                <th>Гарантия до</th>
                <th>Статус</th>
                {canModify && <th>Действия</th>}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={canModify ? 7 : 6} className="empty">Нет данных</td></tr>
              ) : (
                list.map((row) => (
                  <tr key={row.equipment_id}>
                    <td>{row.name}</td>
                    <td>{row.model || '—'}</td>
                    <td>{row.serial_number ?? '—'}</td>
                    <td>{row.delivery_date ? row.delivery_date.slice(0, 10) : '—'}</td>
                    <td>{row.warranty_end_date ? row.warranty_end_date.slice(0, 10) : '—'}</td>
                    <td>{row.status}</td>
                    {canModify && (
                      <td>
                        <button type="button" className="btn-icon" onClick={() => handleEdit(row)} title="Редактировать">✏️</button>
                        <button type="button" className="btn-icon danger" onClick={() => handleDelete(row.equipment_id)} title="Удалить">🗑️</button>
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

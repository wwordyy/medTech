import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { warehouses } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

export default function WarehousesPage() {
  const { can } = useAuth();
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState(''); // '' | 'free' | 'all'
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ address: '', number: 1, area: '', price_per_month: '', status: false, occupancy_start_date: '', occupancy_end_date: '' });

  const load = async () => {
    setLoading(true);
    try {
      const statusFilter = filter === 'free' ? false : filter === 'occupied' ? true : undefined;
      const data = await warehouses.list(statusFilter);
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]);

  const handleSave = async () => {
    if (editing && form.status && (!form.occupancy_start_date || !form.occupancy_end_date)) {
      alert('При статусе «Занят» укажите дату начала и дату окончания занятости.');
      return;
    }
    try {
      if (editing) {
        await warehouses.update(editing.id_warehouse_int, form);
      } else {
        await warehouses.create(form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ address: '', number: 1, area: '', price_per_month: '', status: false, occupancy_start_date: '', occupancy_end_date: '' });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = (w) => {
    setEditing(w);
    setShowForm(true);
    setForm({
      address: w.address || '',
      number: w.number ?? 1,
      area: w.area ?? '',
      price_per_month: w.price_per_month ?? '',
      status: !!w.status,
      occupancy_start_date: w.occupancy_start_date ? String(w.occupancy_start_date).slice(0, 10) : '',
      occupancy_end_date: w.occupancy_end_date ? String(w.occupancy_end_date).slice(0, 10) : '',
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditing(null);
    setForm({ address: '', number: '', area: '', price_per_month: '', status: false, occupancy_start_date: '', occupancy_end_date: '' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить склад?')) return;
    try {
      await warehouses.delete(id);
      load();
      if (editing?.id_warehouse_int === id) handleCancel();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ address: '', number: 1, area: '', price_per_month: '', status: false, occupancy_start_date: '', occupancy_end_date: '' });
    setShowForm(true);
  };

  return (
    <PageCard title="Склады" icon="📦">
      <div className="page-filters">
        <button type="button" className={filter === 'free' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('free')}>Свободны</button>
        <button type="button" className={filter === 'all' || filter === '' ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter('all')}>Все склады</button>
        {can('addWarehouse') && <button type="button" className="btn-add" style={{ marginLeft: 'auto' }} onClick={handleAdd}>Добавить склад</button>}
      </div>

      {showForm && (editing ? can('editWarehouse') : can('addWarehouse')) && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование склада' : 'Добавить склад'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Адрес</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Номер склада</label>
              <input type="number" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Площадь м²</label>
              <input type="number" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Цена аренды склада в месяц</label>
              <input type="number" value={form.price_per_month} onChange={(e) => setForm({ ...form, price_per_month: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Статус</label>
              <select
                value={form.status ? '1' : '0'}
                onChange={(e) => setForm({ ...form, status: e.target.value === '1' })}
                disabled={!editing}
              >
                <option value="0">Свободен</option>
                <option value="1">Занят</option>
              </select>
              {!editing && <span className="form-hint">Новый склад создаётся только свободным</span>}
            </div>
            {editing && form.status && (
              <>
                <div className="form-group">
                  <label>Дата начала занятости</label>
                  <input
                    type="date"
                    value={form.occupancy_start_date}
                    onChange={(e) => setForm({ ...form, occupancy_start_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Дата окончания занятости</label>
                  <input
                    type="date"
                    value={form.occupancy_end_date}
                    onChange={(e) => setForm({ ...form, occupancy_end_date: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>
          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={handleSave}>Сохранить</button>
            <button type="button" className="btn-secondary" onClick={handleCancel}>Отмена</button>
          </div>
        </div>
      )}

      <div className="list-cards">
        {loading ? <p className="loading">Загрузка...</p> : list.map((w) => (
          <div key={w.id_warehouse_int} className="warehouse-card">
            <div className="card-left">
              <span className="warehouse-address">{w.address}</span>
              <span className={'status-dot ' + (w.status ? 'occupied' : 'free')} />
              <span className="status-text">{w.status ? 'занят' : 'свободен'}</span>
              {w.status && w.occupancy_start_date && w.occupancy_end_date && (
                <span className="warehouse-dates">
                  {String(w.occupancy_start_date).slice(0, 10)} — {String(w.occupancy_end_date).slice(0, 10)}
                </span>
              )}
            </div>
            <div className="card-actions">
              {can('editWarehouse') && <button type="button" className="btn-icon" onClick={() => handleEdit(w)} title="Редактировать">✏️</button>}
              {can('deleteWarehouse') && <button type="button" className="btn-icon danger" onClick={() => handleDelete(w.id_warehouse_int)} title="Удалить">🗑️</button>}
            </div>
          </div>
        ))}
        {!loading && list.length === 0 && <p className="empty">Нет складов</p>}
      </div>
    </PageCard>
  );
}

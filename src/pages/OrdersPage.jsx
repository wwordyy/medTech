import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { canEdit } from '../utils/permissions';
import { orders, clients } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

const STATUS_OPTIONS = ['в процессе', 'выполнен'];

export default function OrdersPage() {
  const { user } = useAuth();
  const canModify = canEdit(user?.roleName, 'orders');
  const [list, setList] = useState([]);
  const [clientsList, setClientsList] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ client_id: '', order_date: '', total_amount: '', status: 'в процессе' });

  const load = async () => {
    setLoading(true);
    try {
      const [ordersData, clientsData] = await Promise.all([
        orders.list({ search: search || undefined, status: statusFilter || undefined }),
        clients.list(),
      ]);
      setList(Array.isArray(ordersData) ? ordersData : []);
      setClientsList(Array.isArray(clientsData) ? clientsData : []);
    } catch {
      setList([]);
      setClientsList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const resetForm = () => {
    setForm({ client_id: '', order_date: new Date().toISOString().slice(0, 10), total_amount: '', status: 'в процессе' });
    setEditing(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!form.client_id) { alert('Выберите клиента'); return; }
    try {
      const payload = { client_id: Number(form.client_id), order_date: form.order_date || new Date().toISOString().slice(0, 10), total_amount: Number(form.total_amount) || 0, status: form.status || 'в процессе' };
      if (editing) await orders.update(editing.order_id, payload);
      else await orders.create(payload);
      resetForm();
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = (row) => {
    setEditing(row);
    setForm({
      client_id: row.client_id ?? '',
      order_date: row.order_date ? row.order_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      total_amount: row.total_amount ?? '',
      status: row.status || 'в процессе',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить заказ?')) return;
    try {
      await orders.delete(id);
      load();
      if (editing?.order_id === id) resetForm();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Заказы" icon="📋">
      <div className="page-actions-row">
        <div className="search-wrap">
          <input type="text" placeholder="Поиск по номеру, клиенту" value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
          <option value="">Все статусы</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {canModify && <button type="button" className="btn-add" onClick={() => { setEditing(null); setForm({ client_id: '', order_date: new Date().toISOString().slice(0, 10), total_amount: '', status: 'в процессе' }); setShowForm(true); }}>Сделать новый заказ</button>}
      </div>

      {showForm && canModify && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование заказа' : 'Новый заказ'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Клиент *</label>
              <select value={form.client_id} onChange={(e) => setForm((f) => ({ ...f, client_id: e.target.value }))} required>
                <option value="">— Выберите —</option>
                {clientsList.map((c) => <option key={c.clients_id} value={c.clients_id}>{c.organization_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Дата заказа</label>
              <input type="date" value={form.order_date} onChange={(e) => setForm((f) => ({ ...f, order_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Сумма (₽)</label>
              <input type="number" step="0.01" value={form.total_amount} onChange={(e) => setForm((f) => ({ ...f, total_amount: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Статус</label>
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
                <th>Номер заказа</th>
                <th>Клиент</th>
                <th>Дата заказа</th>
                <th>Сумма (₽)</th>
                <th>Статус</th>
                {canModify && <th>Действия</th>}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={canModify ? 6 : 5} className="empty">Нет данных</td></tr>
              ) : (
                list.map((row) => (
                  <tr key={row.order_id}>
                    <td>{row.order_id}</td>
                    <td>{row.client_name || '—'}</td>
                    <td>{row.order_date ? row.order_date.slice(0, 10) : '—'}</td>
                    <td>{row.total_amount != null ? Number(row.total_amount).toLocaleString('ru-RU') : '—'}</td>
                    <td>{row.status}</td>
                    {canModify && (
                      <td>
                        <button type="button" className="btn-icon" onClick={() => handleEdit(row)} title="Редактировать">✏️</button>
                        <button type="button" className="btn-icon danger" onClick={() => handleDelete(row.order_id)} title="Удалить">🗑️</button>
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

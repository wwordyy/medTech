import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { contracts, clients, warehouses, notifications } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

export default function ContractsPage() {
  const { can } = useAuth();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [reminder, setReminder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [clientsList, setClientsList] = useState([]);
  const [warehousesList, setWarehousesList] = useState([]);
  const [form, setForm] = useState({
    client_id: '', warehouse_id: '', start_date: '', end_date: '', total_price: '', payment_status: false,
    additional_services: '', service_ids: [],
  });

  const load = async () => {
    setLoading(true);
    try {
      const [data, notif] = await Promise.all([
        contracts.list(search || undefined),
        notifications.list().catch(() => ({ renewals: [], unpaid: [] })),
      ]);
      setList(Array.isArray(data) ? data : []);
      const r = notif.renewals?.[0];
      setReminder(r ? { text: `Продление через 7 дней: №${r.id_contract_int}`, company: r.company_name } : null);
    } catch {
      setList([]);
      setReminder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => {
    if (showForm) {
      clients.list().then(setClientsList).catch(() => setClientsList([]));
      warehouses.list().then((d) => setWarehousesList(Array.isArray(d) ? d : [])).catch(() => setWarehousesList([]));
    }
  }, [showForm]);

  const handleCreate = async () => {
    try {
      const w = warehousesList.find((x) => x.id_warehouse_int === parseInt(form.warehouse_id));
      const price = form.total_price ? Number(form.total_price) : (w?.price_per_month ? Number(w.price_per_month) * 1 : 0);
      await contracts.create({
        client_id: parseInt(form.client_id),
        warehouse_id: parseInt(form.warehouse_id),
        start_date: form.start_date,
        end_date: form.end_date,
        total_price: price,
        payment_status: !!form.payment_status,
      });
      setShowForm(false);
      setForm({ client_id: '', warehouse_id: '', start_date: '', end_date: '', total_price: '', payment_status: false, additional_services: '', service_ids: [] });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить договор?')) return;
    try {
      await contracts.delete(id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Договоры" icon="📋">
      {reminder && <div className="reminder-badge">⏱ {reminder.text}</div>}
      <div className="search-row">
        <input type="text" placeholder="Поиск" value={search} onChange={(e) => setSearch(e.target.value)} />
        <span>🔍</span>
        {can('createContract') && <button type="button" className="btn-add" onClick={() => setShowForm(true)}>Добавить</button>}
      </div>

      {showForm && can('createContract') && (
        <div className="page-form">
          <h3>Новый договор аренды</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Клиент:</label>
              <select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                <option value="">Выберите клиента</option>
                {clientsList.map((c) => <option key={c.id_client_int} value={c.id_client_int}>{c.company_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Склад:</label>
              <select value={form.warehouse_id} onChange={(e) => {
                const w = warehousesList.find((x) => x.id_warehouse_int === parseInt(e.target.value));
                setForm({ ...form, warehouse_id: e.target.value, total_price: w?.price_per_month ? String(w.price_per_month) : form.total_price });
              }}>
                <option value="">Выберите склад</option>
                {warehousesList.filter((w) => !w.status).map((w) => <option key={w.id_warehouse_int} value={w.id_warehouse_int}>{w.address} №{w.number}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label>Начало аренды</label>
                <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
              </div>
              <span>-</span>
              <div style={{ flex: 1 }}>
                <label>Конец аренды</label>
                <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
              </div>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Дополнительные услуги:</label>
              <textarea value={form.additional_services} onChange={(e) => setForm({ ...form, additional_services: e.target.value })} placeholder="Описание услуг" rows={2} />
            </div>
            <div className="form-group">
              <label>Статус оплаты</label>
              <select value={form.payment_status ? '1' : '0'} onChange={(e) => setForm({ ...form, payment_status: e.target.value === '1' })}>
                <option value="0">Не оплачен</option>
                <option value="1">Оплачен</option>
              </select>
            </div>
            <div className="form-group">
              <label>Итоговая цена:</label>
              <input type="number" value={form.total_price} onChange={(e) => setForm({ ...form, total_price: e.target.value })} />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-primary" onClick={handleCreate}>Сохранить</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Отмена</button>
          </div>
        </div>
      )}

      <div className="list-cards">
        {loading ? <p className="loading">Загрузка...</p> : list.map((c) => (
          <div key={c.id_contract_int} className="contract-card">
            <div className="col">№{c.id_contract_int}</div>
            <div className="col">{c.company_name}</div>
            <div className="col">
              <span className={'status-dot ' + (c.payment_status ? 'paid' : 'unpaid')} />
              {c.payment_status ? 'оплачен' : 'не оплачен'}
            </div>
            {can('deleteContract') && <button type="button" className="btn-icon danger" onClick={() => handleDelete(c.id_contract_int)}>🗑️</button>}
          </div>
        ))}
        {!loading && list.length === 0 && <p className="empty">Нет договоров</p>}
      </div>
    </PageCard>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { canEdit } from '../utils/permissions';
import { service as serviceApi, equipment, employees } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

const SERVICE_TYPES = ['ТО', 'ремонт', 'диагностика'];
const STATUS_OPTIONS = ['планируется', 'выполнено'];

export default function ServicePage() {
  const { user } = useAuth();
  const canModify = canEdit(user?.roleName, 'service');
  const isEngineer = user?.roleName === 'Инженер';
  const [list, setList] = useState([]);
  const [equipmentList, setEquipmentList] = useState([]);
  const [employeesList, setEmployeesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    equipment_id: '', employee_id: '', description: '', result: '', service_type: 'ТО', service_date: '', order_id: '', cost: '', status: 'планируется',
  });

  const load = async () => {
    setLoading(true);
    try {
      const params = isEngineer ? { employee_id: user?.id } : {};
      const [serviceData, equipData, empData] = await Promise.all([
        serviceApi.list(params),
        equipment.list(),
        employees.list({ role: 'Инженер' }).catch(() => []),
      ]);
      setList(Array.isArray(serviceData) ? serviceData : []);
      setEquipmentList(Array.isArray(equipData) ? equipData : []);
      setEmployeesList(Array.isArray(empData) ? empData : []);
    } catch {
      setList([]);
      setEquipmentList([]);
      setEmployeesList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user?.id, isEngineer]);

  const resetForm = () => {
    setForm({
      equipment_id: '', employee_id: String(user?.id || ''), description: '', result: '', service_type: 'ТО',
      service_date: new Date().toISOString().slice(0, 10), order_id: '', cost: '', status: 'планируется',
    });
    setEditing(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!form.equipment_id) { alert('Выберите оборудование'); return; }
    if (!form.service_type) { alert('Укажите вид работ'); return; }
    try {
      const payload = {
        equipment_id: Number(form.equipment_id),
        employee_id: form.employee_id ? Number(form.employee_id) : user?.id || null,
        description: form.description || null,
        result: form.result || null,
        service_type: form.service_type,
        service_date: form.service_date || new Date().toISOString().slice(0, 10),
        order_id: form.order_id ? Number(form.order_id) : null,
        cost: form.cost !== '' ? Number(form.cost) : null,
        status: form.status || 'планируется',
      };
      if (editing) await serviceApi.update(editing.service_id, payload);
      else await serviceApi.create(payload);
      resetForm();
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = (row) => {
    setEditing(row);
    setForm({
      equipment_id: row.equipment_id ?? '',
      employee_id: row.employee_id ?? user?.id ?? '',
      description: row.description || '',
      result: row.result || '',
      service_type: row.service_type || 'ТО',
      service_date: row.service_date ? row.service_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      order_id: row.order_id ?? '',
      cost: row.cost != null ? row.cost : '',
      status: row.status || 'планируется',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить запись?')) return;
    try {
      await serviceApi.delete(id);
      load();
      if (editing?.service_id === id) resetForm();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <PageCard title="Обслуживание и ремонты" icon="🛠">
      {canModify && (
        <div className="page-actions-row">
          <button type="button" className="btn-add" onClick={() => { setEditing(null); setForm({ equipment_id: '', employee_id: String(user?.id || ''), description: '', result: '', service_type: 'ТО', service_date: new Date().toISOString().slice(0, 10), order_id: '', cost: '', status: 'планируется' }); setShowForm(true); }}>
            Добавить запись
          </button>
        </div>
      )}

      {showForm && canModify && (
        <div className="page-form">
          <h3>{editing ? 'Редактирование' : 'Новая запись (ТО / ремонт)'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Оборудование *</label>
              <select value={form.equipment_id} onChange={(e) => setForm((f) => ({ ...f, equipment_id: e.target.value }))} required>
                <option value="">— Выберите —</option>
                {equipmentList.map((e) => <option key={e.equipment_id} value={e.equipment_id}>{e.name} {e.serial_number ? '(' + e.serial_number + ')' : ''}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Инженер</label>
              <select value={form.employee_id} onChange={(e) => setForm((f) => ({ ...f, employee_id: e.target.value }))}>
                <option value="">—</option>
                {employeesList.map((emp) => <option key={emp.employee_id} value={emp.employee_id}>{emp.surname} {emp.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Вид работ *</label>
              <select value={form.service_type} onChange={(e) => setForm((f) => ({ ...f, service_type: e.target.value }))}>
                {SERVICE_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Дата</label>
              <input type="date" value={form.service_date} onChange={(e) => setForm((f) => ({ ...f, service_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Статус</label>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Стоимость (₽)</label>
              <input type="number" step="0.01" value={form.cost} onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))} />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Описание</label>
              <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Результат</label>
              <input value={form.result} onChange={(e) => setForm((f) => ({ ...f, result: e.target.value }))} />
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
                <th>Оборудование</th>
                <th>Дата</th>
                <th>Вид работ</th>
                <th>Статус</th>
                <th>Стоимость (₽)</th>
                <th>Инженер</th>
                {canModify && <th>Действия</th>}
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={canModify ? 7 : 6} className="empty">Нет данных</td></tr>
              ) : (
                list.map((row) => (
                  <tr key={row.service_id}>
                    <td>{row.equipment_name || '—'} {row.equipment_serial ? '(' + row.equipment_serial + ')' : ''}</td>
                    <td>{row.service_date ? row.service_date.slice(0, 10) : '—'}</td>
                    <td>{row.service_type}</td>
                    <td>{row.status}</td>
                    <td>{row.cost != null ? Number(row.cost).toLocaleString('ru-RU') : '—'}</td>
                    <td>{row.employee_name ? row.employee_surname + ' ' + row.employee_name : '—'}</td>
                    {canModify && (
                      <td>
                        <button type="button" className="btn-icon" onClick={() => handleEdit(row)} title="Редактировать">✏️</button>
                        <button type="button" className="btn-icon danger" onClick={() => handleDelete(row.service_id)} title="Удалить">🗑️</button>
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

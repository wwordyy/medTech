import { useState } from 'react';
import { reports } from '../api/api';
import PageCard from '../components/ui/PageCard';
import './Pages.css';

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [warrantyDays, setWarrantyDays] = useState(30);

  const openPdf = (type) => {
    if (type === 'completed-orders') reports.completedOrdersPdf(dateFrom, dateTo);
    else if (type === 'equipment-status') reports.equipmentStatusPdf();
    else if (type === 'income') reports.incomePdf(dateFrom, dateTo);
    else if (type === 'warranty-expiring') reports.warrantyExpiringPdf(warrantyDays);
  };

  return (
    <PageCard title="Отчёты" icon="📊">
      <div className="reports-form">
        <div className="form-group">
          <label>Период (от — до)</label>
          <div className="form-row-inline">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            <span>—</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>Оборудование с истекающей гарантией (в течение, дней)</label>
          <input type="number" min="1" value={warrantyDays} onChange={(e) => setWarrantyDays(Number(e.target.value) || 30)} />
        </div>
      </div>

      <div className="reports-list">
        <div className="report-block">
          <h4>Количество выполненных заказов</h4>
          <p className="report-desc">За выбранный период. Экспорт в PDF.</p>
          <button type="button" className="btn-primary" onClick={() => openPdf('completed-orders')}>Сформировать PDF</button>
        </div>
        <div className="report-block">
          <h4>Состояние оборудования</h4>
          <p className="report-desc">Сводка по статусам (в работе, на обслуживании, в ремонте).</p>
          <button type="button" className="btn-primary" onClick={() => openPdf('equipment-status')}>Сформировать PDF</button>
        </div>
        <div className="report-block">
          <h4>Доходы от продаж и обслуживания</h4>
          <p className="report-desc">За выбранный период: доход от выполненных заказов и от ТО/ремонтов.</p>
          <button type="button" className="btn-primary" onClick={() => openPdf('income')}>Сформировать PDF</button>
        </div>
        <div className="report-block">
          <h4>Список оборудования с истекающей гарантией</h4>
          <p className="report-desc">Оборудование, у которого гарантия заканчивается в указанное число дней.</p>
          <button type="button" className="btn-primary" onClick={() => openPdf('warranty-expiring')}>Сформировать PDF</button>
        </div>
      </div>
    </PageCard>
  );
}

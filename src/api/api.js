const API = '/api';

async function req(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(text || res.statusText);
  }
  if (!res.ok) throw new Error(data?.error || res.statusText);
  return data;
}

export const auth = {
  login: (login, password) => req('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  register: (data) => req('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
};

export const equipment = {
  list: (params) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set('search', params.search);
    if (params?.status) sp.set('status', params.status);
    return req('/equipment' + (sp.toString() ? '?' + sp : ''));
  },
  create: (data) => req('/equipment', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => req('/equipment/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => req('/equipment/' + id, { method: 'DELETE' }),
};

export const clients = {
  list: (search) => req('/clients' + (search ? '?search=' + encodeURIComponent(search) : '')),
  create: (data) => req('/clients', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => req('/clients/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => req('/clients/' + id, { method: 'DELETE' }),
};

export const orders = {
  list: (params) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set('search', params.search);
    if (params?.status) sp.set('status', params.status);
    return req('/orders' + (sp.toString() ? '?' + sp : ''));
  },
  create: (data) => req('/orders', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => req('/orders/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => req('/orders/' + id, { method: 'DELETE' }),
};

export const service = {
  list: (params) => {
    const sp = new URLSearchParams();
    if (params?.employee_id) sp.set('employee_id', params.employee_id);
    if (params?.equipment_id) sp.set('equipment_id', params.equipment_id);
    return req('/service' + (sp.toString() ? '?' + sp : ''));
  },
  create: (data) => req('/service', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => req('/service/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => req('/service/' + id, { method: 'DELETE' }),
};

export const employees = {
  list: (params) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set('search', params.search);
    if (params?.role) sp.set('role', params.role);
    return req('/employees' + (sp.toString() ? '?' + sp : ''));
  },
  update: (id, data) => req('/employees/' + id, { method: 'PATCH', body: JSON.stringify(data) }),
};

export const reports = {
  completedOrdersPdf: (dateFrom, dateTo) => window.open(API + '/reports/completed-orders?date_from=' + encodeURIComponent(dateFrom || '') + '&date_to=' + encodeURIComponent(dateTo || ''), '_blank'),
  equipmentStatusPdf: () => window.open(API + '/reports/equipment-status', '_blank'),
  incomePdf: (dateFrom, dateTo) => window.open(API + '/reports/income?date_from=' + encodeURIComponent(dateFrom || '') + '&date_to=' + encodeURIComponent(dateTo || ''), '_blank'),
  warrantyExpiringPdf: (days) => window.open(API + '/reports/warranty-expiring?days=' + (days || 30), '_blank'),
  data: {
    completedOrders: (dateFrom, dateTo) => req('/reports/data/completed-orders?date_from=' + encodeURIComponent(dateFrom || '') + '&date_to=' + encodeURIComponent(dateTo || '')),
    equipmentStatus: () => req('/reports/data/equipment-status'),
    income: (dateFrom, dateTo) => req('/reports/data/income?date_from=' + encodeURIComponent(dateFrom || '') + '&date_to=' + encodeURIComponent(dateTo || '')),
    warrantyExpiring: (days) => req('/reports/data/warranty-expiring?days=' + (days || 30)),
  },
};

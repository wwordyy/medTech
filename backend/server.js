const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { pool } = require('./db');

const app = express();
const PORT = process.env.PORT || 3007;

app.use(cors());
app.use(express.json());

// --- Валидация: только буквы (ФИО, названия)
function onlyLetters(str) {
    if (str == null || typeof str !== 'string') return false;
    return /^[а-яёА-ЯЁa-zA-Z\s\-]+$/.test(str.trim()) || str.trim() === '';
}
// Телефон: +7 и 11 символов (вместе с +7)
function validPhone(val) {
    if (val == null || val === '') return true;
    const s = String(val).replace(/\s/g, '');
    return /^\+7\d{10}$/.test(s) && s.length === 12;
}
function normalizePhone(val) {
    if (val == null || val === '') return null;
    const s = String(val).replace(/\s/g, '');
    const m = s.match(/^\+?7(\d{10})$/);
    if (m) return '+7' + m[1];
    if (/^8\d{10}$/.test(s)) return '+7' + s.slice(1);
    return null;
}
function validEmail(val) {
    if (val == null || val === '') return false;
    const s = String(val).trim();
    return s.includes('@') && s.length >= 3 && s.indexOf('@') > 0 && s.indexOf('@') < s.length - 1;
}

// --- Авторизация по логину и паролю (таблица Сотрудники)
app.post('/api/auth/login', async (req, res) => {
    try {
        const { login: loginVal, password } = req.body;
        if (!loginVal || !password) return res.status(400).json({ error: 'Введите логин и пароль' });
        const r = await pool.query(
            `SELECT employee_id, name, surname, middle_name, phone, position, login, email, status, role
             FROM employees WHERE login = $1 AND password = $2 AND status = true`,
            [String(loginVal).trim(), String(password)]
        );
        if (r.rows.length === 0) return res.status(401).json({ error: 'Неверный логин или пароль' });
        const u = r.rows[0];
        const user = {
            id: Number(u.employee_id),
            login: String(u.login || ''),
            name: String(u.name || ''),
            surname: String(u.surname || ''),
            middleName: u.middle_name != null ? String(u.middle_name) : null,
            position: String(u.position || ''),
            roleName: u.role ? String(u.role) : 'Инженер',
        };
        res.json({ user });
    } catch (e) {
        console.error('Login error:', e.message);
        res.status(500).json({ error: 'Ошибка входа. Проверьте подключение к БД.' });
    }
});

// Регистрация нового сотрудника (только роль Инженер, админом зарегистрироваться нельзя)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, surname, middle_name, phone, login, password, email } = req.body;
        if (!name || !surname || !login || !password) return res.status(400).json({ error: 'Имя, фамилия, логин и пароль обязательны' });
        if (!onlyLetters(name)) return res.status(400).json({ error: 'Имя: только буквы' });
        if (!onlyLetters(surname)) return res.status(400).json({ error: 'Фамилия: только буквы' });
        if (middle_name != null && middle_name !== '' && !onlyLetters(middle_name)) return res.status(400).json({ error: 'Отчество: только буквы' });
        if (email && !validEmail(email)) return res.status(400).json({ error: 'Email должен содержать @' });
        if (phone && !validPhone(phone)) return res.status(400).json({ error: 'Телефон: +7 и 11 цифр (например +79161234567)' });
        const phoneNorm = normalizePhone(phone);
        const r = await pool.query(
            `INSERT INTO employees (name, surname, middle_name, phone, position, login, password, email, status, role)
             VALUES ($1, $2, $3, $4, NULL, $5, $6, $7, true, 'Руководитель') RETURNING employee_id, login, name, surname, role`,
            [name.trim(), surname.trim(), (middle_name && middle_name.trim()) || null, phoneNorm || null, login.trim(), password, email || null]
        );
        res.status(201).json(r.rows[0]);
    } catch (e) {
        if (e.code === '23505') return res.status(400).json({ error: 'Такой логин уже занят' });
        res.status(500).json({ error: e.message });
    }
});

// --- Оборудование (Equipment)
app.get('/api/equipment', async (req, res) => {
    try {
        const { search, status } = req.query;
        let q = 'SELECT * FROM equipment ORDER BY equipment_id';
        const params = [];
        const conditions = [];
        if (status && String(status).trim()) { conditions.push('status = $' + (params.length + 1)); params.push(String(status).trim()); }
        if (search && String(search).trim()) { conditions.push('(name ILIKE $' + (params.length + 1) + ' OR model ILIKE $' + (params.length + 1) + ' OR serial_number::text ILIKE $' + (params.length + 1) + ')'); params.push('%' + String(search).trim() + '%'); }
        if (conditions.length) q = 'SELECT * FROM equipment WHERE ' + conditions.join(' AND ') + ' ORDER BY equipment_id';
        const r = await pool.query(q, params);
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/equipment', async (req, res) => {
    try {
        const { name, model, manufacturer, delivery_date, warranty_end_date, status, serial_number } = req.body;
        if (!name) return res.status(400).json({ error: 'Название обязательно' });
        const r = await pool.query(
            `INSERT INTO equipment (name, model, manufacturer, delivery_date, warranty_end_date, status, serial_number)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [name.trim(), model?.trim() || null, manufacturer?.trim() || null, delivery_date || null, warranty_end_date || null, status || 'в работе', serial_number != null ? String(serial_number) : null]
        );
        res.status(201).json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.put('/api/equipment/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, model, manufacturer, delivery_date, warranty_end_date, status, serial_number } = req.body;
        const r = await pool.query(
            `UPDATE equipment SET name = COALESCE($1, name), model = COALESCE($2, model), manufacturer = COALESCE($3, manufacturer),
             delivery_date = COALESCE($4, delivery_date), warranty_end_date = COALESCE($5, warranty_end_date),
             status = COALESCE($6, status), serial_number = COALESCE($7, serial_number) WHERE equipment_id = $8 RETURNING *`,
            [name?.trim(), model?.trim(), manufacturer?.trim(), delivery_date, warranty_end_date, status, serial_number != null ? String(serial_number) : null, parseInt(id)]
        );
        if (r.rows.length === 0) return res.status(404).json({ error: 'Оборудование не найдено' });
        res.json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.delete('/api/equipment/:id', async (req, res) => {
    try {
        const r = await pool.query('DELETE FROM equipment WHERE equipment_id = $1 RETURNING 1', [parseInt(req.params.id)]);
        if (r.rows.length === 0) return res.status(404).json({ error: 'Оборудование не найдено' });
        res.json({ message: 'Оборудование удалено' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Клиенты (Clients)
app.get('/api/clients', async (req, res) => {
    try {
        const { search } = req.query;
        let q = 'SELECT * FROM clients ORDER BY organization_name';
        const params = [];
        if (search && String(search).trim()) {
            const s = '%' + String(search).trim() + '%';
            q = 'SELECT * FROM clients WHERE organization_name ILIKE $1 OR contact_person ILIKE $1 OR email ILIKE $1 OR phone LIKE $1 OR address ILIKE $1 ORDER BY organization_name';
            params.push(s);
        }
        const r = await pool.query(q, params);
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/clients', async (req, res) => {
    try {
        const { organization_name, contact_person, phone, email, address } = req.body;
        if (!organization_name) return res.status(400).json({ error: 'Название клиники обязательно' });
        if (contact_person != null && contact_person !== '' && !onlyLetters(contact_person)) return res.status(400).json({ error: 'Контактное лицо: только буквы' });
        if (email != null && email !== '' && !validEmail(email)) return res.status(400).json({ error: 'Email должен содержать @' });
        if (phone != null && phone !== '' && !validPhone(phone)) return res.status(400).json({ error: 'Телефон: +7 и 11 цифр' });
        const phoneNorm = normalizePhone(phone);
        const r = await pool.query(
            'INSERT INTO clients (organization_name, address, contact_person, email, phone) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [organization_name.trim(), address?.trim() || null, contact_person?.trim() || null, email?.trim() || null, phoneNorm || null]
        );
        res.status(201).json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.put('/api/clients/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { organization_name, contact_person, phone, email, address } = req.body;
        if (contact_person !== undefined && contact_person !== null && contact_person !== '' && !onlyLetters(contact_person)) return res.status(400).json({ error: 'Контактное лицо: только буквы' });
        if (email !== undefined && email !== null && email !== '' && !validEmail(email)) return res.status(400).json({ error: 'Email должен содержать @' });
        if (phone !== undefined && phone !== null && phone !== '' && !validPhone(phone)) return res.status(400).json({ error: 'Телефон: +7 и 11 цифр' });
        const phoneNorm = phone !== undefined ? normalizePhone(phone) : undefined;
        const sets = [];
        const params = [];
        let idx = 1;
        if (organization_name !== undefined) { sets.push('organization_name = $' + idx++); params.push(organization_name); }
        if (address !== undefined) { sets.push('address = $' + idx++); params.push(address); }
        if (contact_person !== undefined) { sets.push('contact_person = $' + idx++); params.push(contact_person); }
        if (email !== undefined) { sets.push('email = $' + idx++); params.push(email); }
        if (phoneNorm !== undefined) { sets.push('phone = $' + idx++); params.push(phoneNorm); }
        if (sets.length === 0) return res.status(400).json({ error: 'Нет полей для обновления' });
        params.push(parseInt(id));
        const r = await pool.query('UPDATE clients SET ' + sets.join(', ') + ' WHERE clients_id = $' + idx + ' RETURNING *', params);
        if (r.rows.length === 0) return res.status(404).json({ error: 'Клиент не найден' });
        res.json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.delete('/api/clients/:id', async (req, res) => {
    try {
        const r = await pool.query('DELETE FROM clients WHERE clients_id = $1 RETURNING 1', [parseInt(req.params.id)]);
        if (r.rows.length === 0) return res.status(404).json({ error: 'Клиент не найден' });
        res.json({ message: 'Клиент удалён' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Заказы (Orders)
app.get('/api/orders', async (req, res) => {
    try {
        const { search, status } = req.query;
        let q = `SELECT o.*, c.organization_name AS client_name FROM orders o LEFT JOIN clients c ON o.client_id = c.clients_id ORDER BY o.order_id DESC`;
        const params = [];
        const conditions = [];
        if (status && String(status).trim()) { conditions.push('o.status = $' + (params.length + 1)); params.push(String(status).trim()); }
        if (search && String(search).trim()) { conditions.push('(o.order_id::text LIKE $' + (params.length + 1) + ' OR c.organization_name ILIKE $' + (params.length + 1) + ')'); params.push('%' + String(search).trim() + '%'); }
        if (conditions.length) q = `SELECT o.*, c.organization_name AS client_name FROM orders o LEFT JOIN clients c ON o.client_id = c.clients_id WHERE ` + conditions.join(' AND ') + ' ORDER BY o.order_id DESC';
        const r = await pool.query(q, params);
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const { client_id, order_date, total_amount, status } = req.body;
        if (!client_id) return res.status(400).json({ error: 'Выберите клиента' });
        const r = await pool.query(
            `INSERT INTO orders (client_id, order_date, total_amount, status) VALUES ($1, $2, $3, $4) RETURNING *`,
            [parseInt(client_id), order_date || new Date().toISOString().slice(0, 10), Number(total_amount) || 0, status || 'в процессе']
        );
        res.status(201).json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.put('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { client_id, order_date, total_amount, status } = req.body;
        const r = await pool.query(
            `UPDATE orders SET client_id = COALESCE($1, client_id), order_date = COALESCE($2, order_date),
             total_amount = COALESCE($3, total_amount), status = COALESCE($4, status) WHERE order_id = $5 RETURNING *`,
            [client_id ? parseInt(client_id) : null, order_date, total_amount != null ? Number(total_amount) : null, status, parseInt(id)]
        );
        if (r.rows.length === 0) return res.status(404).json({ error: 'Заказ не найден' });
        res.json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.delete('/api/orders/:id', async (req, res) => {
    try {
        const r = await pool.query('DELETE FROM orders WHERE order_id = $1 RETURNING 1', [parseInt(req.params.id)]);
        if (r.rows.length === 0) return res.status(404).json({ error: 'Заказ не найден' });
        res.json({ message: 'Заказ удалён' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Обслуживание и ремонты (Service)
app.get('/api/service', async (req, res) => {
    try {
        const { employee_id, equipment_id } = req.query;
        let q = `SELECT s.*, e.name AS equipment_name, e.serial_number AS equipment_serial,
                 emp.name AS employee_name, emp.surname AS employee_surname
                 FROM service s
                 LEFT JOIN equipment e ON s.equipment_id = e.equipment_id
                 LEFT JOIN employees emp ON s.employee_id = emp.employee_id
                 ORDER BY s.service_date DESC, s.service_id DESC`;
        const params = [];
        const conditions = [];
        if (employee_id) { conditions.push('s.employee_id = $' + (params.length + 1)); params.push(parseInt(employee_id)); }
        if (equipment_id) { conditions.push('s.equipment_id = $' + (params.length + 1)); params.push(parseInt(equipment_id)); }
        if (conditions.length) q = `SELECT s.*, e.name AS equipment_name, e.serial_number AS equipment_serial,
                 emp.name AS employee_name, emp.surname AS employee_surname
                 FROM service s LEFT JOIN equipment e ON s.equipment_id = e.equipment_id
                 LEFT JOIN employees emp ON s.employee_id = emp.employee_id
                 WHERE ` + conditions.join(' AND ') + ' ORDER BY s.service_date DESC, s.service_id DESC';
        const r = await pool.query(q, params);
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/service', async (req, res) => {
    try {
        const { equipment_id, employee_id, description, result, service_type, service_date, order_id, cost, status } = req.body;
        if (!equipment_id) return res.status(400).json({ error: 'Укажите оборудование' });
        if (!service_type) return res.status(400).json({ error: 'Укажите вид работ' });
        const r = await pool.query(
            `INSERT INTO service (equipment_id, employee_id, description, result, service_type, service_date, order_id, cost, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [parseInt(equipment_id), employee_id ? parseInt(employee_id) : null, description?.trim() || null, result?.trim() || null,
                service_type.trim(), service_date || new Date().toISOString().slice(0, 10), order_id ? parseInt(order_id) : null,
                cost != null ? Number(cost) : null, status || 'планируется']
        );
        res.status(201).json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.put('/api/service/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { equipment_id, employee_id, description, result, service_type, service_date, order_id, cost, status } = req.body;
        const r = await pool.query(
            `UPDATE service SET equipment_id = COALESCE($1, equipment_id), employee_id = COALESCE($2, employee_id),
             description = COALESCE($3, description), result = COALESCE($4, result), service_type = COALESCE($5, service_type),
             service_date = COALESCE($6, service_date), order_id = COALESCE($7, order_id), cost = COALESCE($8, cost), status = COALESCE($9, status)
             WHERE service_id = $10 RETURNING *`,
            [equipment_id ? parseInt(equipment_id) : null, employee_id ? parseInt(employee_id) : null, description, result, service_type, service_date,
                order_id ? parseInt(order_id) : null, cost != null ? Number(cost) : null, status, parseInt(id)]
        );
        if (r.rows.length === 0) return res.status(404).json({ error: 'Запись не найдена' });
        res.json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.delete('/api/service/:id', async (req, res) => {
    try {
        const r = await pool.query('DELETE FROM service WHERE service_id = $1 RETURNING 1', [parseInt(req.params.id)]);
        if (r.rows.length === 0) return res.status(404).json({ error: 'Запись не найдена' });
        res.json({ message: 'Запись удалена' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Сотрудники (для выбора инженера и админки)
app.get('/api/employees', async (req, res) => {
    try {
        const { search, role } = req.query;
        let q = 'SELECT employee_id, name, surname, middle_name, phone, position, login, email, status, role FROM employees ORDER BY surname';
        const params = [];
        const conditions = [];
        if (role && String(role).trim()) { conditions.push('role = $' + (params.length + 1)); params.push(String(role).trim()); }
        if (search && String(search).trim()) { conditions.push('(surname ILIKE $' + (params.length + 1) + ' OR name ILIKE $' + (params.length + 1) + ' OR login ILIKE $' + (params.length + 1) + ')'); params.push('%' + String(search).trim() + '%'); }
        if (conditions.length) q = 'SELECT employee_id, name, surname, middle_name, phone, position, login, email, status, role FROM employees WHERE ' + conditions.join(' AND ') + ' ORDER BY surname';
        const r = await pool.query(q, params);
        res.json(r.rows.map(x => ({ ...x, password: undefined })));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Обновление роли сотрудника (для настроек, только допустимые роли)
const ALLOWED_ROLES = ['Администратор', 'Инженер', 'Руководитель'];
app.patch('/api/employees/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Некорректный ID' });
        const { role, status } = req.body;
        const updates = [];
        const values = [];
        let pos = 1;
        if (role !== undefined && ALLOWED_ROLES.includes(String(role))) {
            updates.push('role = $' + pos++);
            values.push(String(role));
        }
        if (typeof status === 'boolean') {
            updates.push('status = $' + pos++);
            values.push(status);
        }
        if (updates.length === 0) return res.status(400).json({ error: 'Укажите role или status' });
        values.push(id);
        const r = await pool.query(
            'UPDATE employees SET ' + updates.join(', ') + ' WHERE employee_id = $' + pos + ' RETURNING employee_id, name, surname, login, email, status, role',
            values
        );
        if (r.rows.length === 0) return res.status(404).json({ error: 'Сотрудник не найден' });
        res.json(r.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- Отчёты (на русском, экспорт в PDF)
const PDFDocument = require('pdfkit');
function getCyrillicFontPath() {
    const candidates = [
        path.join(__dirname, 'fonts', 'arial.ttf'),
        path.join(__dirname, 'fonts', 'Arial.ttf'),
        'C:\\Windows\\Fonts\\arial.ttf',
        'C:\\Windows\\Fonts\\Arial.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ];
    for (const p of candidates) {
        try {
            if (fs.existsSync(p)) return p;
        } catch (_) {}
    }
    return null;
}

function createPdfWithCyrillic() {
    const doc = new PDFDocument();
    const fontPath = getCyrillicFontPath();
    if (fontPath) {
        try {
            doc.registerFont('Cyrillic', fontPath);
            doc.font('Cyrillic');
        } catch (e) { console.warn('PDF font:', e.message); }
    }
    return doc;
}

function sendPdf(doc, res, filename) {
    res.setHeader('Content-Type', 'application/pdf; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
    doc.pipe(res);
    doc.end();
}

// Период: от/до (query: date_from, date_to)
function parsePeriod(req) {
    let dateFrom = req.query.date_from || req.query.dateFrom;
    let dateTo = req.query.date_to || req.query.dateTo;
    const y = new Date().getFullYear();
    const m = new Date().getMonth();
    if (!dateFrom) dateFrom = new Date(y, m, 1).toISOString().slice(0, 10);
    if (!dateTo) dateTo = new Date().toISOString().slice(0, 10);
    return { dateFrom, dateTo };
}

// 1) Количество выполненных заказов за период
app.get('/api/reports/completed-orders', async (req, res) => {
    try {
        const { dateFrom, dateTo } = parsePeriod(req);
        const r = await pool.query(
            `SELECT COUNT(*) AS cnt FROM orders WHERE status = 'выполнен' AND order_date BETWEEN $1::date AND $2::date`,
            [dateFrom, dateTo]
        );
        const cnt = Number(r.rows[0]?.cnt || 0);
        const doc = createPdfWithCyrillic();
        doc.fontSize(18).text('Отчёт: Количество выполненных заказов', 50, 50);
        doc.fontSize(12).text('Период: с ' + dateFrom + ' по ' + dateTo, 50, 80);
        doc.fontSize(14).text('Количество выполненных заказов: ' + cnt, 50, 120);
        sendPdf(doc, res, 'completed-orders-' + dateFrom + '-' + dateTo + '.pdf');
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// 2) Состояние оборудования
app.get('/api/reports/equipment-status', async (req, res) => {
    try {
        const r = await pool.query(`SELECT status, COUNT(*) AS cnt FROM equipment GROUP BY status ORDER BY status`);
        const doc = createPdfWithCyrillic();
        doc.fontSize(18).text('Отчёт: Состояние оборудования', 50, 50);
        let yPos = 90;
        r.rows.forEach((row) => {
            doc.fontSize(12).text(row.status + ': ' + row.cnt + ' ед.', 50, yPos);
            yPos += 25;
        });
        sendPdf(doc, res, 'equipment-status.pdf');
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// 3) Доходы от продаж и обслуживания за период
app.get('/api/reports/income', async (req, res) => {
    try {
        const { dateFrom, dateTo } = parsePeriod(req);
        const [ordersSum, serviceSum] = await Promise.all([
            pool.query(`SELECT COALESCE(SUM(total_amount), 0) AS s FROM orders WHERE status = 'выполнен' AND order_date BETWEEN $1::date AND $2::date`, [dateFrom, dateTo]),
            pool.query(`SELECT COALESCE(SUM(cost), 0) AS s FROM service WHERE service_date BETWEEN $1::date AND $2::date`, [dateFrom, dateTo])
        ]);
        const sales = Number(ordersSum.rows[0]?.s || 0);
        const serviceIncome = Number(serviceSum.rows[0]?.s || 0);
        const total = sales + serviceIncome;
        const doc = createPdfWithCyrillic();
        doc.fontSize(18).text('Отчёт: Доходы от продаж и обслуживания', 50, 50);
        doc.fontSize(12).text('Период: с ' + dateFrom + ' по ' + dateTo, 50, 80);
        doc.fontSize(12).text('Доход от продаж (выполненные заказы): ' + sales.toLocaleString('ru-RU') + ' ₽', 50, 110);
        doc.fontSize(12).text('Доход от обслуживания и ремонтов: ' + serviceIncome.toLocaleString('ru-RU') + ' ₽', 50, 135);
        doc.fontSize(14).text('Итого: ' + total.toLocaleString('ru-RU') + ' ₽', 50, 170);
        sendPdf(doc, res, 'income-' + dateFrom + '-' + dateTo + '.pdf');
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// 4) Список оборудования с истекающей гарантией (на дату или в течение N дней)
app.get('/api/reports/warranty-expiring', async (req, res) => {
    try {
        const days = parseInt(req.query.days || '30', 10) || 30;
        const r = await pool.query(
            `SELECT equipment_id, name, model, serial_number, warranty_end_date, status
             FROM equipment WHERE warranty_end_date IS NOT NULL AND warranty_end_date BETWEEN CURRENT_DATE AND (CURRENT_DATE + $1::int)
             ORDER BY warranty_end_date`,
            [days]
        );
        const doc = createPdfWithCyrillic();
        doc.fontSize(18).text('Отчёт: Оборудование с истекающей гарантией (в течение ' + days + ' дн.)', 50, 50);
        let yPos = 90;
        r.rows.forEach((row, i) => {
            doc.fontSize(12).text((i + 1) + '. ' + (row.name || '') + ' — гарантия до ' + row.warranty_end_date + ' (серийный № ' + (row.serial_number || '-') + ')', 50, yPos);
            yPos += 22;
        });
        if (r.rows.length === 0) doc.fontSize(12).text('Нет оборудования с истекающей гарантией.', 50, yPos);
        sendPdf(doc, res, 'warranty-expiring.pdf');
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// JSON-версии отчётов для предпросмотра (опционально)
app.get('/api/reports/data/completed-orders', async (req, res) => {
    try {
        const { dateFrom, dateTo } = parsePeriod(req);
        const r = await pool.query(`SELECT COUNT(*) AS cnt FROM orders WHERE status = 'выполнен' AND order_date BETWEEN $1::date AND $2::date`, [dateFrom, dateTo]);
        res.json({ dateFrom, dateTo, count: Number(r.rows[0]?.cnt || 0) });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/reports/data/equipment-status', async (req, res) => {
    try {
        const r = await pool.query(`SELECT status, COUNT(*) AS cnt FROM equipment GROUP BY status ORDER BY status`);
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/reports/data/income', async (req, res) => {
    try {
        const { dateFrom, dateTo } = parsePeriod(req);
        const [o, s] = await Promise.all([
            pool.query(`SELECT COALESCE(SUM(total_amount), 0) AS s FROM orders WHERE status = 'выполнен' AND order_date BETWEEN $1::date AND $2::date`, [dateFrom, dateTo]),
            pool.query(`SELECT COALESCE(SUM(cost), 0) AS s FROM service WHERE service_date BETWEEN $1::date AND $2::date`, [dateFrom, dateTo])
        ]);
        res.json({
            dateFrom, dateTo,
            sales: Number(o.rows[0]?.s || 0),
            serviceIncome: Number(s.rows[0]?.s || 0),
            total: Number(o.rows[0]?.s || 0) + Number(s.rows[0]?.s || 0),
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/reports/data/warranty-expiring', async (req, res) => {
    try {
        const days = parseInt(req.query.days || '30', 10) || 30;
        const r = await pool.query(
            `SELECT equipment_id, name, model, serial_number, warranty_end_date, status FROM equipment
             WHERE warranty_end_date IS NOT NULL AND warranty_end_date BETWEEN CURRENT_DATE AND (CURRENT_DATE + $1::int) ORDER BY warranty_end_date`,
            [days]
        );
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

const server = app.listen(PORT, () => console.log('МедТехУчет API: http://localhost:' + PORT));
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error('Порт ' + PORT + ' занят. Задайте PORT в .env');
        process.exit(1);
    }
    throw err;
});

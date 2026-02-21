-- МедТехУчет: схема БД по макету.
-- Выполните в новой БД (например medtech) или сделайте резервную копию: старые таблицы (role, employee, warehouse, client, contract, service) не используются этой версией.
-- Сотрудники: авторизация по логину/паролю, роль (Администратор, Инженер, Руководитель)
CREATE TABLE IF NOT EXISTS employees (
    employee_id SERIAL PRIMARY KEY,
    name VARCHAR(25) NOT NULL,
    surname VARCHAR(25) NOT NULL,
    middle_name VARCHAR(25),
    phone VARCHAR(20),
    position VARCHAR(30),
    login VARCHAR(30) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    status BOOLEAN DEFAULT true,
    role VARCHAR(30) NOT NULL DEFAULT 'Инженер'
);

-- Оборудование: название, модель, серийный номер, даты, статус
CREATE TABLE IF NOT EXISTS equipment (
    equipment_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    model VARCHAR(100),
    manufacturer VARCHAR(100),
    delivery_date DATE,
    warranty_end_date DATE,
    status VARCHAR(50) NOT NULL DEFAULT 'в работе',
    serial_number VARCHAR(50)
);

-- Клиенты (клиники)
CREATE TABLE IF NOT EXISTS clients (
    clients_id SERIAL PRIMARY KEY,
    organization_name VARCHAR(150) NOT NULL,
    address VARCHAR(200),
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20)
);

-- Заказы на поставку оборудования
CREATE TABLE IF NOT EXISTS orders (
    order_id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(clients_id),
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'в процессе'
);

-- Обслуживание и ремонты (связь с оборудованием, сотрудником, заказом; стоимость)
CREATE TABLE IF NOT EXISTS service (
    service_id SERIAL PRIMARY KEY,
    equipment_id INTEGER REFERENCES equipment(equipment_id),
    employee_id INTEGER REFERENCES employees(employee_id),
    description VARCHAR(255),
    result VARCHAR(255),
    service_type VARCHAR(100) NOT NULL,
    service_date DATE NOT NULL DEFAULT CURRENT_DATE,
    order_id INTEGER REFERENCES orders(order_id),
    cost DECIMAL(12, 2),
    status VARCHAR(50) NOT NULL DEFAULT 'планируется'
);

CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_equipment_warranty ON equipment(warranty_end_date);
CREATE INDEX IF NOT EXISTS idx_service_equipment ON service(equipment_id);
CREATE INDEX IF NOT EXISTS idx_service_employee ON service(employee_id);
CREATE INDEX IF NOT EXISTS idx_orders_client ON orders(client_id);
CREATE INDEX IF NOT EXISTS idx_employees_login ON employees(login);

-- Тестовые данные: администратор (логин admin, пароль admin123), инженер, руководитель
INSERT INTO employees (name, surname, middle_name, phone, position, login, password, email, status, role)
SELECT 'Иван', 'Семёнов', 'Михайлович', '+79161234567', 'Администратор', 'admin', 'admin123', 'admin@medtech.ru', true, 'Администратор'
WHERE NOT EXISTS (SELECT 1 FROM employees WHERE login = 'admin');

INSERT INTO employees (name, surname, middle_name, phone, position, login, password, email, status, role)
SELECT 'Ольга', 'Новикова', 'Андреевна', '+79167654321', 'Инженер', 'engineer', 'engineer123', 'engineer@medtech.ru', true, 'Инженер'
WHERE NOT EXISTS (SELECT 1 FROM employees WHERE login = 'engineer');

INSERT INTO employees (name, surname, middle_name, phone, position, login, password, email, status, role)
SELECT 'Дмитрий', 'Федоров', 'Викторович', '+79161112233', 'Руководитель', 'manager', 'manager123', 'manager@medtech.ru', true, 'Руководитель'
WHERE NOT EXISTS (SELECT 1 FROM employees WHERE login = 'manager');

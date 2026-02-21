INSERT INTO employee (last_name, first_name, middle_name, position, phone, email, password, role_id)
SELECT 'Сидорова', 'Мария', 'Ивановна', 'Менеджер', '89161234567', 'manager2@mastersklad.ru', 'admin123', 2
WHERE NOT EXISTS (SELECT 1 FROM employee WHERE email = 'manager2@mastersklad.ru');

INSERT INTO employee (last_name, first_name, middle_name, position, phone, email, password, role_id)
SELECT 'Козлов', 'Алексей', 'Сергеевич', 'Директор', '89167654321', 'director@mastersklad.ru', 'admin123', 3
WHERE NOT EXISTS (SELECT 1 FROM employee WHERE email = 'director@mastersklad.ru');

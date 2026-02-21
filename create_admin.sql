-- Создание пользователя-администратора для Orlando Magic Store
-- Выполните после orlando_magic_db.sql (таблицы roles и users должны существовать)
-- role_id = 1 — администратор

INSERT INTO users (username, user_password, email, role_id) VALUES
('admin', 'admin123', 'admin@orlando-magic.store', 1)
ON CONFLICT (email) DO NOTHING;

-- Вход: email = admin@orlando-magic.store, пароль = admin123
-- Рекомендуется сменить пароль после первого входа в личном кабинете.

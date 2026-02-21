INSERT INTO "role" (name) VALUES ('Директор')
ON CONFLICT (name) DO NOTHING;

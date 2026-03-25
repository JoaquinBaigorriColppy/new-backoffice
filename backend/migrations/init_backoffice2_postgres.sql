-- ============================================================
-- PostgreSQL init script for backoffice2
-- Mirrors MySQL "backoffice" database schema + seed data
-- ============================================================

-- Run with:
--   docker exec colppy-postgresql-1 psql -U postgres -f /tmp/init_backoffice2_postgres.sql
-- Or copy-paste into psql after connecting.

-- Create database (run as superuser)
SELECT 'CREATE DATABASE backoffice2'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'backoffice2')\gexec

\connect backoffice2;

-- ─── Users ───
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(191) NOT NULL,
  email         VARCHAR(191) NOT NULL,
  password      VARCHAR(191) NOT NULL,
  username      VARCHAR(100) NOT NULL UNIQUE,
  colppy_user_id INTEGER NOT NULL DEFAULT 0,
  remember_token VARCHAR(100),
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW(),
  deleted_at    TIMESTAMP
);

-- ─── Permissions (Spatie) ───
CREATE TABLE IF NOT EXISTS permissions (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(191) NOT NULL,
  guard_name VARCHAR(191) NOT NULL DEFAULT 'api',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ─── Roles (Spatie) ───
CREATE TABLE IF NOT EXISTS roles (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(191) NOT NULL,
  guard_name VARCHAR(191) NOT NULL DEFAULT 'api',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ─── Role ↔ Permission pivot ───
CREATE TABLE IF NOT EXISTS role_has_permissions (
  permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  role_id       INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (permission_id, role_id)
);

-- ─── Model ↔ Permission pivot (direct permissions) ───
CREATE TABLE IF NOT EXISTS model_has_permissions (
  permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  model_type    VARCHAR(191) NOT NULL,
  model_id      BIGINT NOT NULL,
  PRIMARY KEY (permission_id, model_id, model_type)
);
CREATE INDEX IF NOT EXISTS idx_mhp_model ON model_has_permissions(model_id, model_type);

-- ─── Model ↔ Role pivot ───
CREATE TABLE IF NOT EXISTS model_has_roles (
  role_id    INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  model_type VARCHAR(191) NOT NULL,
  model_id   BIGINT NOT NULL,
  PRIMARY KEY (role_id, model_id, model_type)
);
CREATE INDEX IF NOT EXISTS idx_mhr_model ON model_has_roles(model_id, model_type);

-- ─── Historial ───
CREATE TABLE IF NOT EXISTS historial (
  id         SERIAL PRIMARY KEY,
  usuario    VARCHAR(191) NOT NULL,
  mail       VARCHAR(191) NOT NULL,
  accion     VARCHAR(191) NOT NULL,
  entorno    VARCHAR(191) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);


-- ============================================================
-- SEED DATA
-- ============================================================

-- Users (password is bcrypt hash of 'secret')
INSERT INTO users (id, name, email, password, username, colppy_user_id, created_at, updated_at)
VALUES
  (1, 'Administrator', 'develop@colppy.com', '$2y$10$gAbVXBTh47gCwxT9tJ3/wuugUCJrLLN5Nj5GqhYOHOnVX9Ab0kzEO', 'admin', 1, NOW(), NOW()),
  (2, 'Administrator2', 'admin@colppy.com', '$2y$10$eDbm47TFXqXZxF.NXyPWiu3Nhec/v5TXMd1mKM2cI/B8UGAepyOsu', 'admin2', 2, NOW(), NOW())
ON CONFLICT (username) DO NOTHING;

-- Reset sequence
SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 0) FROM users));

-- Roles
INSERT INTO roles (id, name, guard_name) VALUES
  (1, 'admin', 'web'),
  (2, 'usuario-admin', 'web'),
  (3, 'customer-admin', 'web'),
  (4, 'customer-loyalty', 'web'),
  (5, 'customer-care', 'web'),
  (6, 'sales-admin', 'web'),
  (7, 'sales', 'web'),
  (8, 'finance-admin', 'web'),
  (9, 'finance', 'web')
ON CONFLICT DO NOTHING;

SELECT setval('roles_id_seq', (SELECT COALESCE(MAX(id), 0) FROM roles));

-- Permissions
INSERT INTO permissions (id, name, guard_name) VALUES
  (1,  'user.list', 'web'),
  (2,  'user.show', 'web'),
  (3,  'user.edit', 'web'),
  (4,  'user.create', 'web'),
  (5,  'user.destroy', 'web'),
  (6,  'company.list', 'web'),
  (7,  'company.show', 'web'),
  (8,  'company.update', 'web'),
  (9,  'company.details', 'web'),
  (10, 'company.remove-account', 'web'),
  (11, 'company.change-trail', 'web'),
  (12, 'company.change-date', 'web'),
  (13, 'company.change-config', 'web'),
  (14, 'company.activate-plans', 'web'),
  (15, 'company.show-administrators', 'web'),
  (16, 'company.check-plan-accounts', 'web'),
  (17, 'company.import-plan-accounts', 'web'),
  (18, 'company.export-plan-accounts', 'web'),
  (19, 'company.get-access', 'web'),
  (20, 'company.change-administrator', 'web'),
  (21, 'company.deactivate', 'web'),
  (22, 'company.disable', 'web'),
  (23, 'company.bonus-sales', 'web'),
  (24, 'company.bonus-customer', 'web'),
  (25, 'company.billing-reports', 'web'),
  (26, 'company.billing-reports-anual', 'web'),
  (27, 'company.billing-reports-mobile', 'web'),
  (28, 'company.billing-reports-macek', 'web'),
  (29, 'company.managed-conversion', 'web'),
  (30, 'company.all-management-companies', 'web'),
  (31, 'company.downsell', 'web'),
  (32, 'company.change-pago', 'web'),
  (33, 'company.update-pago', 'web'),
  (34, 'company.bonus-company', 'web'),
  (35, 'company.strategy-pricing', 'web'),
  (36, 'company.strategy-edit', 'web'),
  (37, 'colppy_user.list', 'web'),
  (38, 'colppy_user.edit', 'web'),
  (39, 'colppy_user.show', 'web'),
  (40, 'colppy_user.reset-password', 'web'),
  (41, 'history.list', 'web'),
  (42, 'history.show', 'web'),
  (43, 'report.mrr-calculation', 'web'),
  (44, 'report.billing-portfolio', 'web'),
  (45, 'report.churn', 'web'),
  (46, 'report.upsell', 'web'),
  (47, 'report.downsell', 'web'),
  (48, 'report.bonus', 'web'),
  (49, 'files.read-files', 'web'),
  (50, 'files.add-files', 'web'),
  (51, 'inflation.read-rate', 'web'),
  (52, 'inflation.add-rate', 'web'),
  (53, 'queries.delegation-list', 'web')
ON CONFLICT DO NOTHING;

SELECT setval('permissions_id_seq', (SELECT COALESCE(MAX(id), 0) FROM permissions));

-- Role admin (id=1) has ALL permissions
INSERT INTO role_has_permissions (permission_id, role_id)
SELECT id, 1 FROM permissions
ON CONFLICT DO NOTHING;

-- Role usuario-admin (id=2)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (1,2),(2,2),(3,2),(4,2),(5,2),(30,2),(37,2),(38,2),(39,2),(40,2)
ON CONFLICT DO NOTHING;

-- Role customer-admin (id=3)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,3),(7,3),(8,3),(9,3),(10,3),(11,3),(12,3),(13,3),(14,3),(15,3),
  (16,3),(17,3),(18,3),(19,3),(20,3),(21,3),(22,3),(24,3),(29,3),(30,3),
  (31,3),(32,3),(33,3),(34,3),(35,3),(37,3),(38,3),(39,3),(40,3),(41,3),
  (42,3),(49,3),(50,3),(51,3),(52,3),(53,3)
ON CONFLICT DO NOTHING;

-- Role customer-loyalty (id=4)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,4),(7,4),(8,4),(9,4),(10,4),(11,4),(12,4),(15,4),(16,4),(17,4),
  (18,4),(19,4),(20,4),(21,4),(22,4),(24,4),(29,4),(30,4),(31,4),(32,4),
  (33,4),(34,4),(35,4),(37,4),(38,4),(39,4),(40,4),(49,4),(50,4),(51,4),
  (52,4),(53,4)
ON CONFLICT DO NOTHING;

-- Role customer-care (id=5)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,5),(7,5),(8,5),(9,5),(10,5),(11,5),(13,5),(15,5),(16,5),(17,5),
  (18,5),(19,5),(20,5),(30,5),(35,5),(37,5),(38,5),(39,5),(40,5),(49,5),
  (50,5),(51,5),(52,5),(53,5)
ON CONFLICT DO NOTHING;

-- Role sales-admin (id=6)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,6),(7,6),(8,6),(9,6),(11,6),(13,6),(14,6),(15,6),(19,6),(20,6),
  (23,6),(32,6),(33,6),(34,6),(35,6),(37,6),(38,6),(39,6),(40,6),(41,6),
  (42,6),(53,6)
ON CONFLICT DO NOTHING;

-- Role sales (id=7)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,7),(7,7),(8,7),(9,7),(14,7),(15,7),(19,7),(20,7),(35,7),(37,7),
  (38,7),(39,7),(40,7),(53,7)
ON CONFLICT DO NOTHING;

-- Role finance-admin (id=8)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,8),(7,8),(8,8),(9,8),(12,8),(15,8),(19,8),(20,8),(22,8),(32,8),
  (33,8),(35,8),(36,8),(37,8),(38,8),(39,8),(40,8),(41,8),(42,8)
ON CONFLICT DO NOTHING;

-- Role finance (id=9)
INSERT INTO role_has_permissions (permission_id, role_id) VALUES
  (6,9),(7,9),(8,9),(9,9),(12,9),(15,9),(19,9),(20,9),(22,9),(32,9),
  (33,9),(35,9),(36,9),(37,9),(38,9),(39,9),(40,9)
ON CONFLICT DO NOTHING;

-- Assign admin role to both users
INSERT INTO model_has_roles (role_id, model_type, model_id) VALUES
  (1, 'App\Models\User', 1),
  (1, 'App\Models\User', 2)
ON CONFLICT DO NOTHING;

-- ============================================================
-- Done! backoffice2 is ready.
-- Users: admin/secret, admin2/secret
-- ============================================================

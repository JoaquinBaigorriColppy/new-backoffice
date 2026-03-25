-- Migración manual: agrega columna permissions a la tabla users del backoffice
-- Ejecutar UNA sola vez contra la DB backoffice

ALTER TABLE `users`
  ADD COLUMN IF NOT EXISTS `permissions` longtext NULL AFTER `colppy_user_id`;

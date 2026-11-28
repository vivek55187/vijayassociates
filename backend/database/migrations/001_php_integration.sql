-- ------------------------------------------------------------------
--  MIGRATION 001 — PHP integration (safe ALTER statements)
-- ------------------------------------------------------------------
--  Same changes as backend/database/migrate.php, written as SQL so
--  they can also be run from phpMyAdmin → SQL (MariaDB / XAMPP).
--  Every statement uses IF NOT EXISTS: existing rows are kept and the
--  file can be run more than once.
-- ------------------------------------------------------------------

USE vijay_associates;

ALTER TABLE admins    CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE enquiries CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE projects  CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS service_type VARCHAR(50) NULL AFTER phone;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS source_page VARCHAR(100) NULL AFTER message;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP AFTER created_at;
ALTER TABLE enquiries MODIFY status ENUM('New','Contacted','Resolved') NOT NULL DEFAULT 'New';
CREATE INDEX IF NOT EXISTS idx_enquiries_status  ON enquiries (status);
CREATE INDEX IF NOT EXISTS idx_enquiries_service ON enquiries (service_type);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries (created_at);

CREATE UNIQUE INDEX IF NOT EXISTS uniq_admins_username ON admins (username);
ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_login_at DATETIME NULL AFTER password;

ALTER TABLE projects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

CREATE TABLE IF NOT EXISTS rate_limits (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  action     VARCHAR(40) NOT NULL,
  ip_hash    CHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rate_lookup (action, ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

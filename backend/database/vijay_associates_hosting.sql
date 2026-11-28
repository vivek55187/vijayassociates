-- ------------------------------------------------------------------
--  VIJAY ASSOCIATES — complete database structure
-- ------------------------------------------------------------------
--  PRODUCTION / HOSTING version: no CREATE DATABASE or USE lines.
--  In phpMyAdmin, first click your (prefixed) database, then Import this file.
--  No admin account or password is included — create it at /admin/setup.php
-- ------------------------------------------------------------------

-- Admin users of the admin panel. Passwords are stored as password_hash() values.
CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password      VARCHAR(255) NOT NULL,          -- bcrypt / argon2 hash, never plain text
  last_login_at DATETIME NULL,
  created_at    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY email (email),
  UNIQUE KEY uniq_admins_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Enquiries sent from the website's contact form.
CREATE TABLE IF NOT EXISTS enquiries (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  phone        VARCHAR(20)  NOT NULL,           -- stored as +91XXXXXXXXXX
  service_type VARCHAR(50)  NULL,               -- Buy / Sell / Rent / Consultancy / General
  message      TEXT         NOT NULL,
  source_page  VARCHAR(100) NULL,               -- e.g. "Contact", "The Gorakhpur Project"
  status       ENUM('New','Contacted','Resolved') NOT NULL DEFAULT 'New',
  created_at   TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_enquiries_status (status),
  INDEX idx_enquiries_service (service_type),
  INDEX idx_enquiries_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Projects shown on the "Our Work" page.
CREATE TABLE IF NOT EXISTS projects (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  location    VARCHAR(150) NULL,
  description TEXT NULL,
  image       VARCHAR(255) NULL,                -- file name inside backend/uploads/projects/
  created_at  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Recent attempts, used for rate limiting (spam / password guessing).
CREATE TABLE IF NOT EXISTS rate_limits (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  action     VARCHAR(40) NOT NULL,              -- "enquiry" or "admin_login"
  ip_hash    CHAR(64) NOT NULL,                 -- SHA-256 hash, not the real IP address
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rate_lookup (action, ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

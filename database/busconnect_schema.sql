-- ================================================================
--  BusConnect Platform — Complete MySQL Database Schema
--  Import this file via phpMyAdmin → Import tab
--  Version: 1.0.0  |  Engine: InnoDB  |  Charset: utf8mb4
-- ================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE DATABASE IF NOT EXISTS `busconnect` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `busconnect`;

-- ----------------------------------------------------------------
-- Table: companies
-- ----------------------------------------------------------------
CREATE TABLE `companies` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`         VARCHAR(150) NOT NULL,
  `slug`         VARCHAR(150) NOT NULL UNIQUE,
  `logo`         VARCHAR(255) NULL,
  `description`  TEXT NULL,
  `email`        VARCHAR(150) NOT NULL UNIQUE,
  `phone`        VARCHAR(30)  NOT NULL,
  `address`      VARCHAR(255) NULL,
  `status`       ENUM('active','suspended','inactive') NOT NULL DEFAULT 'active',
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: roles
-- ----------------------------------------------------------------
CREATE TABLE `roles` (
  `id`           TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`         VARCHAR(50) NOT NULL UNIQUE,
  `display_name` VARCHAR(100) NOT NULL,
  `description`  VARCHAR(255) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` (`name`, `display_name`, `description`) VALUES
  ('super_admin', 'Super Admin',    'Full platform access'),
  ('semi_admin',  'Company Admin',  'Company-scoped access only'),
  ('customer',    'Customer',       'Mobile app user');

-- ----------------------------------------------------------------
-- Table: users  (customers + admins unified)
-- ----------------------------------------------------------------
CREATE TABLE `users` (
  `id`                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`                 VARCHAR(150) NOT NULL,
  `email`                VARCHAR(191) NOT NULL UNIQUE,
  `email_verified_at`    TIMESTAMP NULL DEFAULT NULL,
  `phone`                VARCHAR(30)  NULL,
  `phone_verified_at`    TIMESTAMP NULL DEFAULT NULL,
  `password`             VARCHAR(255) NOT NULL,
  `role_id`              TINYINT UNSIGNED NOT NULL DEFAULT 3,
  `company_id`           INT UNSIGNED NULL DEFAULT NULL COMMENT 'For semi_admin only',
  `avatar`               VARCHAR(255) NULL,
  `is_active`            TINYINT(1) NOT NULL DEFAULT 1,
  `remember_token`       VARCHAR(100) NULL,
  `refresh_token`        TEXT NULL,
  `last_login_at`        TIMESTAMP NULL DEFAULT NULL,
  `last_login_ip`        VARCHAR(45)  NULL,
  `created_at`           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `users_role_id_fk`    (`role_id`),
  KEY `users_company_id_fk` (`company_id`),
  CONSTRAINT `users_role_id_fk`    FOREIGN KEY (`role_id`)    REFERENCES `roles`     (`id`),
  CONSTRAINT `users_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: buses
-- ----------------------------------------------------------------
CREATE TABLE `buses` (
  `id`                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_id`           INT UNSIGNED NOT NULL,
  `name`                 VARCHAR(150) NOT NULL,
  `registration_number`  VARCHAR(50)  NOT NULL UNIQUE,
  `type`                 ENUM('standard','vip','luxury') NOT NULL DEFAULT 'standard',
  `capacity`             SMALLINT UNSIGNED NOT NULL DEFAULT 42,
  `amenities`            JSON NULL COMMENT 'e.g. ["AC","WiFi","USB Charging"]',
  `image`                VARCHAR(255) NULL,
  `is_active`            TINYINT(1) NOT NULL DEFAULT 1,
  `created_at`           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `buses_company_id_fk` (`company_id`),
  CONSTRAINT `buses_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: drivers
-- ----------------------------------------------------------------
CREATE TABLE `drivers` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_id`      INT UNSIGNED NOT NULL,
  `name`            VARCHAR(150) NOT NULL,
  `email`           VARCHAR(191) NULL,
  `phone`           VARCHAR(30)  NOT NULL,
  `license_number`  VARCHAR(50)  NOT NULL UNIQUE,
  `license_expiry`  DATE         NOT NULL,
  `avatar`          VARCHAR(255) NULL,
  `rating`          DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `total_trips`     INT UNSIGNED NOT NULL DEFAULT 0,
  `is_active`       TINYINT(1)   NOT NULL DEFAULT 1,
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `drivers_company_id_fk` (`company_id`),
  CONSTRAINT `drivers_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: routes
-- ----------------------------------------------------------------
CREATE TABLE `routes` (
  `id`                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_id`         INT UNSIGNED NOT NULL,
  `origin`             VARCHAR(100) NOT NULL,
  `destination`        VARCHAR(100) NOT NULL,
  `distance_km`        FLOAT        NULL,
  `estimated_duration` VARCHAR(20)  NULL COMMENT 'e.g. 6h 30m',
  `base_price`         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `is_active`          TINYINT(1)   NOT NULL DEFAULT 1,
  `created_at`         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `routes_company_id_fk` (`company_id`),
  CONSTRAINT `routes_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: schedules
-- ----------------------------------------------------------------
CREATE TABLE `schedules` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_id`      INT UNSIGNED NOT NULL,
  `route_id`        INT UNSIGNED NOT NULL,
  `bus_id`          INT UNSIGNED NOT NULL,
  `driver_id`       INT UNSIGNED NULL,
  `date`            DATE         NOT NULL,
  `departure_time`  TIME         NOT NULL,
  `arrival_time`    TIME         NOT NULL,
  `price`           DECIMAL(10,2) NOT NULL,
  `available_seats` SMALLINT UNSIGNED NOT NULL,
  `status`          ENUM('scheduled','departed','arrived','cancelled') NOT NULL DEFAULT 'scheduled',
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `schedules_company_id_fk` (`company_id`),
  KEY `schedules_route_id_fk`   (`route_id`),
  KEY `schedules_bus_id_fk`     (`bus_id`),
  KEY `schedules_driver_id_fk`  (`driver_id`),
  CONSTRAINT `schedules_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `schedules_route_id_fk`   FOREIGN KEY (`route_id`)   REFERENCES `routes`     (`id`),
  CONSTRAINT `schedules_bus_id_fk`     FOREIGN KEY (`bus_id`)     REFERENCES `buses`      (`id`),
  CONSTRAINT `schedules_driver_id_fk`  FOREIGN KEY (`driver_id`)  REFERENCES `drivers`    (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: seats
-- ----------------------------------------------------------------
CREATE TABLE `seats` (
  `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bus_id`         INT UNSIGNED NOT NULL,
  `schedule_id`    INT UNSIGNED NOT NULL,
  `company_id`     INT UNSIGNED NOT NULL,
  `seat_number`    VARCHAR(5)   NOT NULL,
  `type`           ENUM('window','aisle','middle') NOT NULL DEFAULT 'middle',
  `price_modifier` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `status`         ENUM('available','reserved','booked','blocked') NOT NULL DEFAULT 'available',
  `reserved_at`    TIMESTAMP NULL DEFAULT NULL,
  `reserved_until` TIMESTAMP NULL DEFAULT NULL,
  `created_at`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `seats_schedule_seat_unique` (`schedule_id`, `seat_number`),
  KEY `seats_bus_id_fk`      (`bus_id`),
  KEY `seats_company_id_fk`  (`company_id`),
  CONSTRAINT `seats_bus_id_fk`      FOREIGN KEY (`bus_id`)      REFERENCES `buses`     (`id`) ON DELETE CASCADE,
  CONSTRAINT `seats_schedule_id_fk` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seats_company_id_fk`  FOREIGN KEY (`company_id`)  REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: bookings
-- ----------------------------------------------------------------
CREATE TABLE `bookings` (
  `id`                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_reference`   VARCHAR(20)  NOT NULL UNIQUE,
  `company_id`          INT UNSIGNED NOT NULL,
  `user_id`             INT UNSIGNED NOT NULL,
  `schedule_id`         INT UNSIGNED NOT NULL,
  `total_amount`        DECIMAL(10,2) NOT NULL,
  `status`              ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  `payment_status`      ENUM('pending','completed','failed','refunded')     NOT NULL DEFAULT 'pending',
  `payment_method`      ENUM('stripe','paypal','mtn_momo','orange_money')   NULL,
  `notes`               TEXT NULL,
  `cancelled_at`        TIMESTAMP NULL DEFAULT NULL,
  `cancellation_reason` TEXT NULL,
  `created_at`          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `bookings_company_id_fk`   (`company_id`),
  KEY `bookings_user_id_fk`      (`user_id`),
  KEY `bookings_schedule_id_fk`  (`schedule_id`),
  CONSTRAINT `bookings_company_id_fk`   FOREIGN KEY (`company_id`)  REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_user_id_fk`      FOREIGN KEY (`user_id`)     REFERENCES `users`     (`id`),
  CONSTRAINT `bookings_schedule_id_fk`  FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: booking_seats  (pivot)
-- ----------------------------------------------------------------
CREATE TABLE `booking_seats` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` INT UNSIGNED NOT NULL,
  `seat_id`    INT UNSIGNED NOT NULL,
  `company_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_seat_unique` (`booking_id`, `seat_id`),
  CONSTRAINT `bs_booking_id_fk`  FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bs_seat_id_fk`     FOREIGN KEY (`seat_id`)    REFERENCES `seats`    (`id`) ON DELETE CASCADE,
  CONSTRAINT `bs_company_id_fk`  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: tickets
-- ----------------------------------------------------------------
CREATE TABLE `tickets` (
  `id`               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ticket_number`    VARCHAR(30)  NOT NULL UNIQUE,
  `booking_id`       INT UNSIGNED NOT NULL,
  `company_id`       INT UNSIGNED NOT NULL,
  `user_id`          INT UNSIGNED NOT NULL,
  `seat_id`          INT UNSIGNED NOT NULL,
  `passenger_name`   VARCHAR(150) NOT NULL,
  `seat_number`      VARCHAR(5)   NOT NULL,
  `qr_code`          TEXT         NOT NULL COMMENT 'Base64 or URL of QR image',
  `qr_token`         VARCHAR(255) NOT NULL UNIQUE COMMENT 'Signed JWT token for verification',
  `status`           ENUM('valid','used','cancelled','expired') NOT NULL DEFAULT 'valid',
  `scanned_at`       TIMESTAMP NULL DEFAULT NULL,
  `scanned_by`       INT UNSIGNED NULL COMMENT 'admin user id who scanned',
  `created_at`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `tickets_booking_id_fk`  (`booking_id`),
  KEY `tickets_company_id_fk`  (`company_id`),
  KEY `tickets_user_id_fk`     (`user_id`),
  KEY `tickets_seat_id_fk`     (`seat_id`),
  CONSTRAINT `tickets_booking_id_fk`  FOREIGN KEY (`booking_id`)  REFERENCES `bookings`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `tickets_company_id_fk`  FOREIGN KEY (`company_id`)  REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tickets_user_id_fk`     FOREIGN KEY (`user_id`)     REFERENCES `users`     (`id`),
  CONSTRAINT `tickets_seat_id_fk`     FOREIGN KEY (`seat_id`)     REFERENCES `seats`     (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: payments
-- ----------------------------------------------------------------
CREATE TABLE `payments` (
  `id`               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id`       INT UNSIGNED NOT NULL,
  `company_id`       INT UNSIGNED NOT NULL,
  `user_id`          INT UNSIGNED NOT NULL,
  `amount`           DECIMAL(10,2) NOT NULL,
  `currency`         VARCHAR(5)   NOT NULL DEFAULT 'XAF',
  `method`           ENUM('stripe','paypal','mtn_momo','orange_money') NOT NULL,
  `status`           ENUM('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
  `transaction_id`   VARCHAR(255) NULL COMMENT 'Payment gateway transaction ID',
  `gateway_response` JSON NULL,
  `paid_at`          TIMESTAMP NULL DEFAULT NULL,
  `refunded_at`      TIMESTAMP NULL DEFAULT NULL,
  `created_at`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `payments_booking_id_fk`  (`booking_id`),
  KEY `payments_company_id_fk`  (`company_id`),
  KEY `payments_user_id_fk`     (`user_id`),
  CONSTRAINT `payments_booking_id_fk`  FOREIGN KEY (`booking_id`)  REFERENCES `bookings`  (`id`) ON DELETE CASCADE,
  CONSTRAINT `payments_company_id_fk`  FOREIGN KEY (`company_id`)  REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `payments_user_id_fk`     FOREIGN KEY (`user_id`)     REFERENCES `users`     (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: notifications
-- ----------------------------------------------------------------
CREATE TABLE `notifications` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(255) NOT NULL,
  `message`     TEXT NOT NULL,
  `type`        ENUM('info','success','warning','alert') NOT NULL DEFAULT 'info',
  `company_id`  INT UNSIGNED NULL COMMENT 'NULL = platform-wide',
  `user_id`     INT UNSIGNED NULL COMMENT 'NULL = broadcast',
  `is_read`     TINYINT(1)   NOT NULL DEFAULT 0,
  `sent_by`     INT UNSIGNED NULL COMMENT 'Admin who sent it',
  `created_at`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `notif_company_id_fk` (`company_id`),
  KEY `notif_user_id_fk`    (`user_id`),
  CONSTRAINT `notif_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notif_user_id_fk`    FOREIGN KEY (`user_id`)    REFERENCES `users`     (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------
-- Table: audit_logs
-- ----------------------------------------------------------------
CREATE TABLE `audit_logs` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`      INT UNSIGNED NULL,
  `company_id`   INT UNSIGNED NULL,
  `action`       VARCHAR(100) NOT NULL,
  `entity_type`  VARCHAR(100) NULL,
  `entity_id`    INT UNSIGNED NULL,
  `old_values`   JSON NULL,
  `new_values`   JSON NULL,
  `ip_address`   VARCHAR(45)  NULL,
  `user_agent`   TEXT NULL,
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `audit_user_id_fk`    (`user_id`),
  KEY `audit_company_id_fk` (`company_id`),
  CONSTRAINT `audit_user_id_fk`    FOREIGN KEY (`user_id`)    REFERENCES `users`     (`id`) ON DELETE SET NULL,
  CONSTRAINT `audit_company_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
--  Seed: Transport Companies
-- ================================================================
INSERT INTO `companies` (`name`, `slug`, `email`, `phone`, `address`, `status`) VALUES
  ('Nso Boys',        'nso-boys',        'admin@nsoboys.cm',        '+237677001122', 'Kumbo, Northwest Region',     'active'),
  ('Vatican Express', 'vatican-express', 'admin@vaticanexpress.cm', '+237699334455', 'Bafoussam, West Region',      'active'),
  ('Moghamo Express', 'moghamo-express', 'admin@moghamoexpress.cm', '+237655112233', 'Batibo, Northwest Region',    'active'),
  ('General Express', 'general-express', 'admin@generalexpress.cm', '+237688990011', 'Douala, Littoral Region',     'active'),
  ('Amour Mezam',     'amour-mezam',     'admin@amourmezam.cm',     '+237666778899', 'Bamenda, Northwest Region',   'suspended');

-- ================================================================
--  Seed: Super Admin Account
--  Password: Admin@1234  (bcrypt hash below)
-- ================================================================
INSERT INTO `users` (`name`, `email`, `password`, `role_id`, `company_id`, `is_active`, `email_verified_at`) VALUES
  ('Super Admin', 'superadmin@busconnect.cm',
   '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
   1, NULL, 1, NOW());

-- Seed Company Admins (password: Admin@1234)
INSERT INTO `users` (`name`, `email`, `password`, `role_id`, `company_id`, `is_active`, `email_verified_at`) VALUES
  ('Nso Boys Admin',        'admin@nsoboys.cm',        '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 1, 1, NOW()),
  ('Vatican Express Admin', 'admin@vaticanexpress.cm', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 2, 1, NOW()),
  ('Moghamo Express Admin', 'admin@moghamoexpress.cm', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 3, 1, NOW()),
  ('General Express Admin', 'admin@generalexpress.cm', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 4, 1, NOW()),
  ('Amour Mezam Admin',     'admin@amourmezam.cm',     '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 5, 0, NOW());

-- ================================================================
--  Indexes for Performance
-- ================================================================
CREATE INDEX idx_bookings_company_date   ON bookings  (company_id, created_at);
CREATE INDEX idx_tickets_status          ON tickets   (status, company_id);
CREATE INDEX idx_schedules_date_company  ON schedules (date, company_id);
CREATE INDEX idx_seats_schedule_status   ON seats     (schedule_id, status);
CREATE INDEX idx_audit_created           ON audit_logs(created_at);
CREATE INDEX idx_payments_company_status ON payments  (company_id, status);

COMMIT;

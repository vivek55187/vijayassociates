<?php
/**
 * ------------------------------------------------------------------
 *  SAFE DATABASE MIGRATION
 * ------------------------------------------------------------------
 *  Updates the EXISTING vijay_associates database for the new
 *  features — without deleting or recreating any table, and without
 *  touching existing rows. It checks what already exists first, so it
 *  is safe to run more than once.
 *
 *  Run it from the command line:
 *      E:\xamp\php\php.exe backend\database\migrate.php
 *
 *  (For safety it does not run from the browser.)
 * ------------------------------------------------------------------
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Run this script from the command line.');
}

require_once __DIR__ . '/../config/database.php';

$pdo = db();

function column_exists(PDO $pdo, string $table, string $column): bool
{
    $statement = $pdo->prepare(
        'SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = :column'
    );
    $statement->execute([':table' => $table, ':column' => $column]);
    return (int) $statement->fetchColumn() > 0;
}

function index_exists(PDO $pdo, string $table, string $index): bool
{
    $statement = $pdo->prepare(
        'SELECT COUNT(*) FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND INDEX_NAME = :index'
    );
    $statement->execute([':table' => $table, ':index' => $index]);
    return (int) $statement->fetchColumn() > 0;
}

function table_collation(PDO $pdo, string $table): string
{
    $statement = $pdo->prepare(
        'SELECT TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table'
    );
    $statement->execute([':table' => $table]);
    return (string) $statement->fetchColumn();
}

function step(string $label, bool $needed, callable $action): void
{
    if (!$needed) {
        echo "  [ok]   $label (already done)\n";
        return;
    }
    $action();
    echo "  [done] $label\n";
}

echo "Migrating database '" . DB_NAME . "'…\n";

$countBefore = (int) $pdo->query('SELECT COUNT(*) FROM enquiries')->fetchColumn();

// 1. Full Unicode support (emoji, all Indian scripts). CONVERT keeps the data.
foreach (['admins', 'enquiries', 'projects'] as $table) {
    step("$table uses utf8mb4", !str_starts_with(table_collation($pdo, $table), 'utf8mb4'), function () use ($pdo, $table) {
        $pdo->exec("ALTER TABLE `$table` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    });
}

// 2. Enquiries: service type, page the enquiry came from, last-updated time.
step('enquiries.service_type column', !column_exists($pdo, 'enquiries', 'service_type'), function () use ($pdo) {
    $pdo->exec('ALTER TABLE enquiries ADD COLUMN service_type VARCHAR(50) NULL AFTER phone');
});
step('enquiries.source_page column', !column_exists($pdo, 'enquiries', 'source_page'), function () use ($pdo) {
    $pdo->exec('ALTER TABLE enquiries ADD COLUMN source_page VARCHAR(100) NULL AFTER message');
});
step('enquiries.updated_at column', !column_exists($pdo, 'enquiries', 'updated_at'), function () use ($pdo) {
    $pdo->exec('ALTER TABLE enquiries ADD COLUMN updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP AFTER created_at');
});
step("enquiries.status defaults to 'New'", true, function () use ($pdo) {
    $pdo->exec("ALTER TABLE enquiries MODIFY status ENUM('New','Contacted','Resolved') NOT NULL DEFAULT 'New'");
});
foreach (['idx_enquiries_status' => 'status', 'idx_enquiries_service' => 'service_type', 'idx_enquiries_created' => 'created_at'] as $index => $column) {
    step("index $index", !index_exists($pdo, 'enquiries', $index), function () use ($pdo, $index, $column) {
        $pdo->exec("CREATE INDEX $index ON enquiries ($column)");
    });
}

// 3. Admins: usernames must be unique; remember the last login time.
step('admins.username is unique', !index_exists($pdo, 'admins', 'uniq_admins_username'), function () use ($pdo) {
    $pdo->exec('CREATE UNIQUE INDEX uniq_admins_username ON admins (username)');
});
step('admins.last_login_at column', !column_exists($pdo, 'admins', 'last_login_at'), function () use ($pdo) {
    $pdo->exec('ALTER TABLE admins ADD COLUMN last_login_at DATETIME NULL AFTER password');
});

// 4. Projects: last-updated time.
step('projects.updated_at column', !column_exists($pdo, 'projects', 'updated_at'), function () use ($pdo) {
    $pdo->exec('ALTER TABLE projects ADD COLUMN updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP AFTER created_at');
});

// 5. New table for rate limiting (spam and password-guessing protection).
step('rate_limits table', true, function () use ($pdo) {
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS rate_limits (
            id INT AUTO_INCREMENT PRIMARY KEY,
            action VARCHAR(40) NOT NULL,
            ip_hash CHAR(64) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_rate_lookup (action, ip_hash, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
});

$countAfter = (int) $pdo->query('SELECT COUNT(*) FROM enquiries')->fetchColumn();
echo "Enquiries before: $countBefore, after: $countAfter " . ($countBefore === $countAfter ? "(unchanged ✓)" : '(CHECK!)') . "\n";
echo "Migration complete.\n";

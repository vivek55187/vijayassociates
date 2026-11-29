<?php
/**
 * ------------------------------------------------------------------
 *  GET /health.php  — health check for Railway (and uptime monitors)
 * ------------------------------------------------------------------
 *  200 {"status":"ok","database":"ok"}       PHP and MySQL both work
 *  503 {"status":"error","database":"error"} MySQL cannot be reached
 *
 *  Reveals no versions, paths or credentials.
 * ------------------------------------------------------------------
 */

require_once __DIR__ . '/config/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$databaseOk = false;
try {
    $pdo = new PDO(
        'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER,
        DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 3]
    );
    $databaseOk = (int) $pdo->query('SELECT 1')->fetchColumn() === 1;
} catch (Throwable $exception) {
    error_log('[health] Database check failed: ' . $exception->getMessage());
}

http_response_code($databaseOk ? 200 : 503);
echo json_encode([
    'status'   => $databaseOk ? 'ok' : 'error',
    'database' => $databaseOk ? 'ok' : 'error',
    'time'     => date('c'),
]);

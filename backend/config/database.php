<?php
/**
 * ------------------------------------------------------------------
 *  DATABASE CONNECTION (PDO)
 * ------------------------------------------------------------------
 *  PDO = "PHP Data Objects", PHP's built-in, secure way to talk to a
 *  database. We use PREPARED STATEMENTS everywhere, which keeps user
 *  input separate from the SQL command and prevents SQL injection.
 *
 *  Usage in any PHP file:
 *      require_once __DIR__ . '/../config/database.php';
 *      $statement = db()->prepare('SELECT * FROM projects WHERE id = :id');
 *
 *  For backwards compatibility with the first test scripts, the
 *  connection is also available as the variable $conn.
 * ------------------------------------------------------------------
 */

require_once __DIR__ . '/config.php';

/**
 * Returns one shared PDO connection (it is created only once per request).
 */
function db(): PDO
{
    static $pdo = null;

    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';

        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // throw an exception on any SQL error
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // rows come back as ['column' => value]
            PDO::ATTR_EMULATE_PREPARES   => false,                  // use the database's real prepared statements
        ]);
        // Store and compare times in Indian Standard Time.
        $pdo->exec("SET time_zone = '+05:30'");
    }

    return $pdo;
}

try {
    $conn = db();
} catch (PDOException $exception) {
    // The real reason goes to the server log only — never to the visitor.
    error_log('[database] Connection failed: ' . $exception->getMessage());
    http_response_code(500);

    if (defined('IS_API') && IS_API) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => 'The service is temporarily unavailable. Please try again later.']);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo '<h1>Service temporarily unavailable</h1><p>Please check that MySQL is running and try again.</p>';
    }
    exit;
}

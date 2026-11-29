<?php
/**
 * ------------------------------------------------------------------
 *  VIJAY ASSOCIATES — CENTRAL BACKEND CONFIGURATION
 * ------------------------------------------------------------------
 *  Every setting the backend needs lives here.
 *
 *  Secret or environment-specific values (database password, SMTP
 *  password, production domain…) are NOT written in this file.
 *  They are read from:
 *     1. a file called  backend/.env   (never uploaded to GitHub), or
 *     2. real environment variables set by the hosting provider.
 *
 *  If a value is missing, a safe default for XAMPP is used, so the
 *  project runs on a fresh XAMPP installation without any .env file.
 * ------------------------------------------------------------------
 */

// Show errors in the log file, never on the screen (visitors must not see them).
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

// All dates are stored and shown in Indian Standard Time.
date_default_timezone_set('Asia/Kolkata');

/**
 * Reads "KEY=VALUE" lines from the .env file into an array.
 * Lines starting with # are comments.
 */
function load_env_file(string $path): array
{
    $values = [];
    if (!is_readable($path)) {
        return $values;
    }

    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$key, $value] = explode('=', $line, 2);
        $value = trim($value);
        // Remove optional surrounding quotes:  KEY="value"
        if (strlen($value) >= 2 && ($value[0] === '"' || $value[0] === "'") && $value[-1] === $value[0]) {
            $value = substr($value, 1, -1);
        }
        $values[trim($key)] = $value;
    }
    return $values;
}

$GLOBALS['VA_ENV'] = load_env_file(__DIR__ . '/../.env');

/**
 * Returns a configuration value: .env file first, then the server's
 * environment variables, then the default given here.
 */
function env(string $key, string $default = ''): string
{
    $fromFile = $GLOBALS['VA_ENV'][$key] ?? '';
    if ($fromFile !== '') {
        return $fromFile;
    }
    $fromServer = getenv($key);
    return ($fromServer === false || $fromServer === '') ? $default : $fromServer;
}

// Railway sets RAILWAY_ENVIRONMENT automatically on every deployment.
define('ON_RAILWAY', env('RAILWAY_ENVIRONMENT') !== '' || env('RAILWAY_ENVIRONMENT_NAME') !== '');

// ---------------- Application ----------------
define('APP_NAME', 'Vijay Associates');
define('APP_ENV', env('APP_ENV', ON_RAILWAY ? 'production' : 'local'));  // "local" or "production"
define('APP_KEY', env('APP_KEY', 'change-this-local-key')); // used to anonymise IP addresses

// ---------------- Database (MySQL / MariaDB) ----------------
// Order of preference:
//   1. DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS        (any host, or XAMPP defaults)
//   2. Railway MySQL variables: MYSQLHOST, MYSQLPORT, MYSQLDATABASE, MYSQLUSER, MYSQLPASSWORD
//   3. A connection URL: DATABASE_URL or MYSQL_URL  (mysql://user:pass@host:port/database)
$databaseUrlText = env('DATABASE_URL', env('MYSQL_URL'));
$databaseUrl = $databaseUrlText !== '' ? (parse_url($databaseUrlText) ?: []) : [];
$urlPart = fn (string $part, string $fallback): string =>
    (isset($databaseUrl[$part]) && $databaseUrl[$part] !== '' && $databaseUrl[$part] !== '/')
        ? urldecode(ltrim((string) $databaseUrl[$part], '/'))
        : $fallback;
define('DB_HOST', env('DB_HOST', env('MYSQLHOST', $urlPart('host', 'localhost'))));
define('DB_PORT', env('DB_PORT', env('MYSQLPORT', $urlPart('port', '3306'))));
define('DB_NAME', env('DB_NAME', env('MYSQLDATABASE', $urlPart('path', 'vijay_associates'))));
define('DB_USER', env('DB_USER', env('MYSQLUSER', $urlPart('user', 'root'))));
define('DB_PASS', env('DB_PASS', env('MYSQLPASSWORD', $urlPart('pass', ''))));
unset($databaseUrlText, $urlPart);
unset($databaseUrl);

define('IS_PRODUCTION', APP_ENV === 'production');
// TRUST_PROXY=1 when HTTPS is handled by a proxy in front of PHP (Railway, Render,
// Cloudflare…). On Railway it is switched on automatically.
define('TRUST_PROXY', env('TRUST_PROXY', ON_RAILWAY ? '1' : '0') === '1');

// ---------------- CORS: websites allowed to call this API ----------------
// Comma-separated list. In production put ONLY the live website addresses,
// for example: https://vijay-associates.vercel.app,https://www.yourdomain.com
$allowedOrigins = array_values(array_filter(array_map(
    fn ($origin) => rtrim(trim($origin), '/'),
    explode(',', env('ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173'))
)));
if (IS_PRODUCTION) {
    // Production accepts HTTPS websites only — localhost entries are dropped.
    $allowedOrigins = array_values(array_filter($allowedOrigins, fn ($origin) => str_starts_with($origin, 'https://')));
}
define('ALLOWED_ORIGINS', $allowedOrigins);
unset($allowedOrigins);

// Public address of this backend (used to build image URLs). Leave empty
// locally — it is then worked out from the current request.
define('PUBLIC_BASE_URL', rtrim(env('PUBLIC_BASE_URL', env('RAILWAY_PUBLIC_DOMAIN') !== '' ? 'https://' . env('RAILWAY_PUBLIC_DOMAIN') : ''), '/'));

// ---------------- Business details ----------------
define('BUSINESS_EMAIL', env('BUSINESS_EMAIL', 'vijayassociates55187@gmail.com'));
define('BUSINESS_PHONE', env('BUSINESS_PHONE', '+917052563221'));

// ---------------- Enquiry form ----------------
// The only service types the website accepts.
define('SERVICE_TYPES', [
    'Buy a Property',
    'Sell a Property',
    'Rent a Property',
    'Property Consultancy',
    'General Property Enquiry',
]);
define('ENQUIRY_STATUSES', ['New', 'Contacted', 'Resolved']);

// Rate limit: at most N enquiries from one visitor within the window.
define('ENQUIRY_RATE_LIMIT', (int) env('ENQUIRY_RATE_LIMIT', '5'));
define('ENQUIRY_RATE_WINDOW_SECONDS', (int) env('ENQUIRY_RATE_WINDOW_SECONDS', '600'));   // 10 minutes
// The same enquiry sent again within this time is treated as a duplicate.
define('DUPLICATE_WINDOW_SECONDS', (int) env('DUPLICATE_WINDOW_SECONDS', '900'));         // 15 minutes

// ---------------- Admin panel ----------------
define('LOGIN_MAX_ATTEMPTS', (int) env('LOGIN_MAX_ATTEMPTS', '5'));
define('LOGIN_LOCK_SECONDS', (int) env('LOGIN_LOCK_SECONDS', '900'));                    // 15 minutes
define('ADMIN_IDLE_TIMEOUT_SECONDS', (int) env('ADMIN_IDLE_TIMEOUT_SECONDS', '7200'));   // 2 hours
// Needed only to create the FIRST admin from a non-local computer (see admin/setup.php).
define('ADMIN_SETUP_KEY', env('ADMIN_SETUP_KEY', ''));
define('ADMIN_PAGE_SIZE', 10);

// ---------------- Project image uploads ----------------
define('UPLOAD_DIR', __DIR__ . '/../uploads/projects');
define('UPLOAD_URL_PATH', '/uploads/projects');
define('UPLOAD_MAX_BYTES', 5 * 1024 * 1024);   // 5 MB
define('ALLOWED_IMAGE_TYPES', [                 // real MIME type => saved extension
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
]);

// ---------------- Email notification (optional) ----------------
// Leave SMTP_HOST empty to switch e-mail notifications off.
// Enquiries are ALWAYS saved in MySQL, whether or not e-mail works.
define('SMTP_HOST', env('SMTP_HOST', ''));
define('SMTP_PORT', (int) env('SMTP_PORT', '587'));
define('SMTP_ENCRYPTION', strtolower(env('SMTP_ENCRYPTION', 'tls')));  // tls, ssl or none
define('SMTP_USERNAME', env('SMTP_USERNAME', ''));
define('SMTP_PASSWORD', env('SMTP_PASSWORD', ''));
define('MAIL_FROM', env('MAIL_FROM', env('SMTP_USERNAME', '')));
define('MAIL_FROM_NAME', env('MAIL_FROM_NAME', 'Vijay Associates Website'));
define('NOTIFY_EMAIL', env('NOTIFY_EMAIL', BUSINESS_EMAIL));

// ---------------- Production safety checks ----------------
// Problems are written to the server error log (never shown to visitors).
if (IS_PRODUCTION) {
    $configProblems = [];
    if (APP_KEY === 'change-this-local-key' || strlen(APP_KEY) < 24) {
        $configProblems[] = 'APP_KEY must be a long random value';
    }
    if (DB_PASS === '') {
        $configProblems[] = 'the database password is empty — use a strong password';
    }
    if (ALLOWED_ORIGINS === []) {
        $configProblems[] = 'ALLOWED_ORIGINS has no https:// website — the React site cannot call the API';
    }
    if (PUBLIC_BASE_URL === '' || !str_starts_with(PUBLIC_BASE_URL, 'https://')) {
        $configProblems[] = 'PUBLIC_BASE_URL should be the https:// address of this backend';
    }
    foreach ($configProblems as $problem) {
        error_log('[config] Production warning: ' . $problem);
    }
    unset($configProblems, $problem);
}

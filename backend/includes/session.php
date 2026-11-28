<?php
/**
 * ------------------------------------------------------------------
 *  ADMIN SESSIONS, LOGIN STATE AND CSRF PROTECTION
 * ------------------------------------------------------------------
 *  HTTP is "stateless": the server forgets you after every request.
 *  A PHP SESSION remembers the logged-in admin between requests. PHP
 *  stores the data on the server and gives the browser only a random
 *  session ID inside a cookie.
 * ------------------------------------------------------------------
 */

/** Starts the admin session with secure cookie settings. */
function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');   // reject session IDs the server did not create
    ini_set('session.use_only_cookies', '1');  // never accept the ID from the URL

    session_name('VA_ADMIN_SESSION');
    session_set_cookie_params([
        'lifetime' => 0,                        // cookie disappears when the browser closes
        'path'     => (backend_base_path() ?: '') . '/',
        'secure'   => IS_PRODUCTION || is_https(), // HTTPS-only cookie (always on in production)
        'httponly' => true,                     // JavaScript cannot read the cookie
        'samesite' => 'Lax',                    // not sent with requests from other websites
    ]);
    session_start();

    // Log out automatically after a period of inactivity.
    if (isset($_SESSION['admin_id'], $_SESSION['last_activity'])
        && time() - $_SESSION['last_activity'] > ADMIN_IDLE_TIMEOUT_SECONDS) {
        logout_admin();
        session_start();
        $_SESSION['flash'] = ['type' => 'info', 'message' => 'You were logged out after a period of inactivity.'];
    }
    $_SESSION['last_activity'] = time();
}

/**
 * True when the session belongs to an admin account that still exists
 * (a deleted account is logged out immediately).
 */
function is_admin_logged_in(): bool
{
    if (!isset($_SESSION['admin_id'])) {
        return false;
    }
    $statement = db()->prepare('SELECT COUNT(*) FROM admins WHERE id = :id');
    $statement->execute([':id' => (int) $_SESSION['admin_id']]);
    if ((int) $statement->fetchColumn() === 0) {
        unset($_SESSION['admin_id'], $_SESSION['admin_username'], $_SESSION['admin_email']);
        return false;
    }
    return true;
}

/** Information about the logged-in admin (id, username, email). */
function current_admin(): array
{
    return [
        'id'       => $_SESSION['admin_id'] ?? null,
        'username' => $_SESSION['admin_username'] ?? '',
        'email'    => $_SESSION['admin_email'] ?? '',
    ];
}

/** Marks the admin as logged in. */
function login_admin(array $admin): void
{
    // A NEW session ID after login stops "session fixation" attacks.
    session_regenerate_id(true);
    $_SESSION['admin_id'] = (int) $admin['id'];
    $_SESSION['admin_username'] = $admin['username'];
    $_SESSION['admin_email'] = $admin['email'];
    $_SESSION['last_activity'] = time();
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

/** Destroys the session completely (data on the server + cookie in the browser). */
function logout_admin(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires'  => time() - 42000,
            'path'     => $params['path'],
            'secure'   => $params['secure'],
            'httponly' => $params['httponly'],
            'samesite' => $params['samesite'],
        ]);
    }
    session_destroy();
}

/** Protects an admin PAGE: visitors who are not logged in go to the login page. */
function require_admin_page(): void
{
    start_admin_session();
    if (!is_admin_logged_in()) {
        $next = $_SERVER['REQUEST_URI'] ?? '';
        header('Location: login.php' . ($next ? '?next=' . urlencode($next) : ''));
        exit;
    }
}

/** Protects an admin API endpoint: answers 401 instead of redirecting. */
function require_admin_api(): void
{
    start_admin_session();
    if (!is_admin_logged_in()) {
        send_json(401, ['success' => false, 'message' => 'Please log in to continue.']);
    }
}

/* ------------------------------------------------------------------
 *  CSRF protection
 *  A random secret token is stored in the session and placed in every
 *  admin form. A request that changes data is accepted only if it
 *  carries the same token — another website cannot know it.
 * ------------------------------------------------------------------ */

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/** Hidden form field containing the CSRF token. */
function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

/** True when the token from the form (or X-CSRF-Token header) matches the session. */
function csrf_is_valid(?string $token = null): bool
{
    $token ??= $_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    return is_string($token) && $token !== '' && isset($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $token);   // timing-safe comparison
}

/* ------------------------------------------------------------------
 *  Flash messages: shown once on the next page (after a redirect).
 * ------------------------------------------------------------------ */

function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function take_flash(): ?array
{
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $flash;
}

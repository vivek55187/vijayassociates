<?php
/**
 * ADMIN LOGIN PAGE — http://localhost/vijay-api/admin/login.php
 *
 * GET  → shows the form
 * POST → checks the username/email + password with password_verify(),
 *        starts the session and goes to the dashboard.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_once __DIR__ . '/partials/auth_layout.php';

start_admin_session();

// Only allow redirects to pages inside the admin folder (no open redirects).
$next = (string) ($_GET['next'] ?? $_POST['next'] ?? '');
$nextIsSafe = preg_match('#^' . preg_quote(backend_base_path(), '#') . '/admin/[a-z\-]+\.php(\?[^\s]*)?$#', $next) === 1;
$redirectTo = $nextIsSafe ? $next : 'dashboard.php';

// Already logged in? Go straight to the dashboard.
if (is_admin_logged_in()) {
    header('Location: ' . $redirectTo);
    exit;
}

// No admin exists yet → the one-time setup page.
if (admin_count() === 0) {
    header('Location: setup.php');
    exit;
}

$error = '';
$identifier = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $identifier = clean_text($_POST['identifier'] ?? '');
    $password = (string) ($_POST['password'] ?? '');

    if (!csrf_is_valid()) {
        $error = 'Your session expired. Please try again.';
    } else {
        $result = attempt_admin_login($identifier, $password);
        if (isset($result['admin'])) {
            login_admin($result['admin']);
            set_flash('success', 'Welcome back, ' . $result['admin']['username'] . '.');
            header('Location: ' . $redirectTo);
            exit;
        }
        http_response_code($result['status']);
        $error = $result['error'];
    }
}

auth_page_start('Log in');
?>
    <p class="muted">Sign in to manage enquiries and projects.</p>

    <?php if ($error !== ''): ?>
        <div class="alert alert-error" role="alert"><?= e($error) ?></div>
    <?php endif; ?>
    <?php if ($flash = take_flash()): ?>
        <div class="alert alert-<?= e($flash['type']) ?>" role="status"><?= e($flash['message']) ?></div>
    <?php endif; ?>

    <form method="post" action="login.php" class="form-stack" novalidate>
        <?= csrf_field() ?>
        <input type="hidden" name="next" value="<?= e($nextIsSafe ? $next : '') ?>">

        <label class="field">
            <span>Username or email</span>
            <input type="text" name="identifier" value="<?= e($identifier) ?>" autocomplete="username" required autofocus>
        </label>

        <label class="field">
            <span>Password</span>
            <input type="password" name="password" autocomplete="current-password" required>
        </label>

        <button type="submit" class="btn btn-primary btn-block">Log in</button>
    </form>
<?php
auth_page_end();

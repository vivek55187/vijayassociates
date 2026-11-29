<?php
/**
 * ONE-TIME ADMIN SETUP — http://localhost/vijay-api/admin/setup.php
 *
 * Creates the FIRST admin account. It switches itself off for ever as
 * soon as one admin exists, so nobody can use it to add accounts later.
 *
 * Extra protection: unless ADMIN_SETUP_KEY is set in backend/.env, the
 * page only works from the computer running the server (localhost).
 * On a live server, set ADMIN_SETUP_KEY first and type it into the form.
 *
 * No password is written in the source code — you choose it here, and
 * only its password_hash() is stored.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_once __DIR__ . '/partials/auth_layout.php';

start_admin_session();

// "Local" means the request really comes from this computer (raw socket
// address, not a forwarded header) — and never counts in production, where
// the setup key is always required.
$isLocalRequest = !IS_PRODUCTION && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
$setupKeyRequired = ADMIN_SETUP_KEY !== '';

// 1. Disabled after the first admin exists.
if (admin_count() > 0) {
    http_response_code(403);
    auth_page_start('Setup complete');
    echo '<p class="muted">An admin account already exists, so this one-time setup page is disabled.</p>';
    echo '<a class="btn btn-primary btn-block" href="login.php">Go to login</a>';
    auth_page_end();
    exit;
}

// 2. From another computer, the setup key is mandatory.
if (!$isLocalRequest && !$setupKeyRequired) {
    http_response_code(403);
    auth_page_start('Setup locked');
    echo '<p class="muted">For security, set <code>ADMIN_SETUP_KEY</code> in <code>backend/.env</code> on the server, then reload this page.</p>';
    auth_page_end();
    exit;
}

$errors = [];
$values = ['username' => '', 'email' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $values['username'] = clean_text($_POST['username'] ?? '');
    $values['email'] = strtolower(clean_text($_POST['email'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');
    $confirm = (string) ($_POST['confirm'] ?? '');

    if (!csrf_is_valid()) {
        $errors['form'] = 'Your session expired. Please try again.';
    } elseif ($setupKeyRequired && !hash_equals(ADMIN_SETUP_KEY, (string) ($_POST['setup_key'] ?? ''))) {
        $errors['setup_key'] = 'The setup key is incorrect.';
    } else {
        $errors = validate_new_admin($values['username'], $values['email'], $password, $confirm);
    }

    if (!$errors) {
        // Check again inside the request, in case two people submit at once.
        if (admin_count() > 0) {
            header('Location: login.php');
            exit;
        }
        $adminId = create_admin($values['username'], $values['email'], $password);
        login_admin(['id' => $adminId, 'username' => $values['username'], 'email' => $values['email']]);
        set_flash('success', 'Your admin account was created. The setup page is now disabled.');
        header('Location: dashboard.php');
        exit;
    }
}

auth_page_start('Create the admin account');
?>
    <p class="muted">This one-time step creates the first administrator. Choose a strong password — it is stored only as a secure hash.</p>

    <?php if (isset($errors['form'])): ?>
        <div class="alert alert-error" role="alert"><?= e($errors['form']) ?></div>
    <?php endif; ?>

    <form method="post" action="setup.php" class="form-stack" novalidate>
        <?= csrf_field() ?>

        <?php if ($setupKeyRequired): ?>
            <label class="field <?= isset($errors['setup_key']) ? 'has-error' : '' ?>">
                <span>Setup key (from backend/.env)</span>
                <input type="password" name="setup_key" autocomplete="off" required>
                <?php if (isset($errors['setup_key'])): ?><small class="error-text"><?= e($errors['setup_key']) ?></small><?php endif; ?>
            </label>
        <?php endif; ?>

        <label class="field <?= isset($errors['username']) ? 'has-error' : '' ?>">
            <span>Username</span>
            <input type="text" name="username" value="<?= e($values['username']) ?>" autocomplete="username" required maxlength="50">
            <?php if (isset($errors['username'])): ?><small class="error-text"><?= e($errors['username']) ?></small><?php endif; ?>
        </label>

        <label class="field <?= isset($errors['email']) ? 'has-error' : '' ?>">
            <span>Email</span>
            <input type="email" name="email" value="<?= e($values['email']) ?>" autocomplete="email" required maxlength="150">
            <?php if (isset($errors['email'])): ?><small class="error-text"><?= e($errors['email']) ?></small><?php endif; ?>
        </label>

        <label class="field <?= isset($errors['password']) ? 'has-error' : '' ?>">
            <span>Password</span>
            <input type="password" name="password" autocomplete="new-password" required minlength="10">
            <small class="hint">At least 10 characters, including letters and numbers.</small>
            <?php if (isset($errors['password'])): ?><small class="error-text"><?= e($errors['password']) ?></small><?php endif; ?>
        </label>

        <label class="field <?= isset($errors['confirm']) ? 'has-error' : '' ?>">
            <span>Confirm password</span>
            <input type="password" name="confirm" autocomplete="new-password" required>
            <?php if (isset($errors['confirm'])): ?><small class="error-text"><?= e($errors['confirm']) ?></small><?php endif; ?>
        </label>

        <button type="submit" class="btn btn-primary btn-block">Create admin account</button>
    </form>
<?php
auth_page_end();

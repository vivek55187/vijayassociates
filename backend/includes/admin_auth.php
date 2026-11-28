<?php
/**
 * ------------------------------------------------------------------
 *  ADMIN AUTHENTICATION
 * ------------------------------------------------------------------
 *  password_hash()   turns a password into a one-way hash (bcrypt),
 *                    so the real password is never stored.
 *  password_verify() checks a typed password against that hash.
 * ------------------------------------------------------------------
 */

/**
 * Tries to log in with a username OR email and a password.
 * Returns ['admin' => row] on success or ['error' => message, 'status' => httpCode].
 */
function attempt_admin_login(string $identifier, string $password): array
{
    // Too many wrong passwords from this computer? Pause logins for a while.
    if (is_rate_limited('admin_login', LOGIN_MAX_ATTEMPTS, LOGIN_LOCK_SECONDS)) {
        return [
            'error'  => 'Too many failed attempts. Please wait ' . (int) (LOGIN_LOCK_SECONDS / 60) . ' minutes and try again.',
            'status' => 429,
        ];
    }

    $identifier = clean_text($identifier);
    if ($identifier === '' || $password === '') {
        return ['error' => 'Please enter your username or email and your password.', 'status' => 422];
    }

    $statement = db()->prepare('SELECT * FROM admins WHERE username = :username OR email = :email LIMIT 1');
    $statement->execute([':username' => $identifier, ':email' => strtolower($identifier)]);
    $admin = $statement->fetch();

    // When the account does not exist we still run password_verify() on a
    // dummy hash, so the response time does not reveal valid usernames.
    // (The dummy is the hash of a random phrase that is not any account's password.)
    $hashToCheck = $admin['password'] ?? '$2y$12$Y2WpIHN.wEDqk4yOVgpKj.iI0/iIghBSeRLbWDB6l5BSuTuzgWaJ6';
    $passwordIsCorrect = password_verify($password, $hashToCheck);

    if (!$admin || !$passwordIsCorrect) {
        record_attempt('admin_login');
        // The same message for "unknown user" and "wrong password" — attackers learn nothing.
        return ['error' => 'Incorrect username/email or password.', 'status' => 401];
    }

    // Upgrade old hashes automatically when PHP's default algorithm improves.
    if (password_needs_rehash($admin['password'], PASSWORD_DEFAULT)) {
        $update = db()->prepare('UPDATE admins SET password = :password WHERE id = :id');
        $update->execute([':password' => password_hash($password, PASSWORD_DEFAULT), ':id' => $admin['id']]);
    }

    $update = db()->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = :id');
    $update->execute([':id' => $admin['id']]);

    clear_attempts('admin_login');
    return ['admin' => $admin];
}

function admin_count(): int
{
    return (int) db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
}

/** Validates the details for a new admin account. Returns an array of errors. */
function validate_new_admin(string $username, string $email, string $password, string $confirm): array
{
    $errors = [];
    if (!preg_match('/^[A-Za-z0-9_.-]{3,50}$/', $username)) {
        $errors['username'] = 'Use 3–50 letters, numbers, dots, dashes or underscores.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
        $errors['email'] = 'Please enter a valid email address.';
    }
    if (strlen($password) < 10 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
        $errors['password'] = 'Use at least 10 characters including letters and numbers.';
    }
    if ($password !== $confirm) {
        $errors['confirm'] = 'The two passwords do not match.';
    }
    return $errors;
}

/** Creates an admin account with a hashed password. */
function create_admin(string $username, string $email, string $password): int
{
    $statement = db()->prepare('INSERT INTO admins (username, email, password) VALUES (:username, :email, :password)');
    $statement->execute([
        ':username' => $username,
        ':email'    => strtolower($email),
        ':password' => password_hash($password, PASSWORD_DEFAULT),   // NEVER store the plain password
    ]);
    return (int) db()->lastInsertId();
}

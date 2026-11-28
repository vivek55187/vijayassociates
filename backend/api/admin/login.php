<?php
/**
 * POST /api/admin/login.php
 * Body (JSON): { "identifier": "username or email", "password": "..." }
 * Starts an admin session and returns a CSRF token for later requests.
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['POST'], true);
require_method('POST');
start_admin_session();

$input = read_json_body();
$result = attempt_admin_login((string) ($input['identifier'] ?? ''), (string) ($input['password'] ?? ''));

if (isset($result['error'])) {
    send_json($result['status'], ['success' => false, 'message' => $result['error']]);
}

login_admin($result['admin']);   // regenerates the session ID

send_json(200, [
    'success'    => true,
    'message'    => 'Logged in successfully.',
    'admin'      => ['username' => $result['admin']['username'], 'email' => $result['admin']['email']],
    'csrf_token' => csrf_token(),
]);
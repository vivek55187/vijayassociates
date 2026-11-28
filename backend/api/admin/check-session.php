<?php
/**
 * GET /api/admin/check-session.php
 * Tells the caller whether an admin is logged in.
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['GET'], true);
require_method('GET');
start_admin_session();

if (!is_admin_logged_in()) {
    send_json(200, ['success' => true, 'authenticated' => false]);
}

$admin = current_admin();
send_json(200, [
    'success'       => true,
    'authenticated' => true,
    'admin'         => ['username' => $admin['username'], 'email' => $admin['email']],
    'csrf_token'    => csrf_token(),
]);
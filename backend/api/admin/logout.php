<?php
/**
 * POST /api/admin/logout.php   (header X-CSRF-Token required)
 * Destroys the admin session.
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['POST'], true);
require_method('POST');
require_admin_api();

if (!csrf_is_valid()) {
    send_json(403, ['success' => false, 'message' => 'Invalid security token. Please refresh and try again.']);
}

logout_admin();
send_json(200, ['success' => true, 'message' => 'Logged out.']);
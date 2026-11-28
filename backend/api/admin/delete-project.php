<?php
/**
 * POST /api/admin/delete-project.php   (header X-CSRF-Token required)
 * Body (JSON): { "id": 3 }
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['POST'], true);
require_method('POST');
require_admin_api();

if (!csrf_is_valid()) {
    send_json(403, ['success' => false, 'message' => 'Invalid security token. Please refresh and try again.']);
}

$input = read_json_body();
$id = (int) ($input['id'] ?? 0);

if ($id <= 0 || !delete_project($id)) {
    send_json(404, ['success' => false, 'message' => 'Project not found.']);
}

send_json(200, ['success' => true, 'message' => 'Project deleted.']);
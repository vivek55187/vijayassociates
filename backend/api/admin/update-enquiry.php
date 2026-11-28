<?php
/**
 * POST /api/admin/update-enquiry.php   (header X-CSRF-Token required)
 * Body (JSON): { "id": 12, "status": "Contacted" }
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
$status = clean_text($input['status'] ?? '');

if (!in_array($status, ENQUIRY_STATUSES, true)) {
    send_json(422, ['success' => false, 'message' => 'Status must be New, Contacted or Resolved.']);
}
if ($id <= 0 || !update_enquiry_status($id, $status)) {
    send_json(404, ['success' => false, 'message' => 'Enquiry not found.']);
}

send_json(200, [
    'success'    => true,
    'message'    => 'Status changed to ' . $status . '.',
    'enquiry'    => enquiry_to_array(find_enquiry($id)),
    'statistics' => enquiry_statistics(),
]);
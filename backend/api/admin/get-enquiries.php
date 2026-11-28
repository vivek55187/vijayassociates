<?php
/**
 * GET /api/admin/get-enquiries.php
 *   ?id=12                         → one enquiry
 *   ?q=name&service=...&status=...&page=2   → filtered, paginated list
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['GET'], true);
require_method('GET');
require_admin_api();

if (isset($_GET['id'])) {
    $enquiry = find_enquiry((int) $_GET['id']);
    if ($enquiry === null) {
        send_json(404, ['success' => false, 'message' => 'Enquiry not found.']);
    }
    send_json(200, ['success' => true, 'enquiry' => enquiry_to_array($enquiry)]);
}

$result = search_enquiries($_GET, (int) ($_GET['page'] ?? 1));

send_json(200, [
    'success'    => true,
    'enquiries'  => array_map('enquiry_to_array', $result['rows']),
    'pagination' => ['page' => $result['page'], 'pages' => $result['pages'], 'total' => $result['total'], 'per_page' => ADMIN_PAGE_SIZE],
    'statistics' => enquiry_statistics(),
]);
<?php
/**
 * POST /api/admin/add-project.php   (multipart/form-data, header X-CSRF-Token or field csrf_token)
 * Fields: title (required), location, description, image (optional file)
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['POST'], true);
require_method('POST');
require_admin_api();

if (!csrf_is_valid()) {
    send_json(403, ['success' => false, 'message' => 'Invalid security token. Please refresh and try again.']);
}

[$project, $errors] = validate_project($_POST);
if ($errors) {
    send_json(422, ['success' => false, 'message' => 'Please correct the highlighted fields.', 'errors' => $errors]);
}

$upload = store_uploaded_image($_FILES['image'] ?? null);
if (isset($upload['error'])) {
    send_json(422, ['success' => false, 'message' => $upload['error'], 'errors' => ['image' => $upload['error']]]);
}

$id = create_project($project, $upload['file']);

send_json(201, ['success' => true, 'message' => 'Project added.', 'project' => project_to_array(find_project($id))]);
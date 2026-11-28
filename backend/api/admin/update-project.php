<?php
/**
 * POST /api/admin/update-project.php   (multipart/form-data, header X-CSRF-Token or field csrf_token)
 * Fields: id, title, location, description, image (optional new file), remove_image (optional "1")
 */
define('IS_API', true);
require_once __DIR__ . '/../../includes/bootstrap.php';

apply_cors(['POST'], true);
require_method('POST');
require_admin_api();

if (!csrf_is_valid()) {
    send_json(403, ['success' => false, 'message' => 'Invalid security token. Please refresh and try again.']);
}

$id = (int) ($_POST['id'] ?? 0);
$existing = $id > 0 ? find_project($id) : null;
if ($existing === null) {
    send_json(404, ['success' => false, 'message' => 'Project not found.']);
}

[$project, $errors] = validate_project($_POST);
if ($errors) {
    send_json(422, ['success' => false, 'message' => 'Please correct the highlighted fields.', 'errors' => $errors]);
}

$upload = store_uploaded_image($_FILES['image'] ?? null);
if (isset($upload['error'])) {
    send_json(422, ['success' => false, 'message' => $upload['error'], 'errors' => ['image' => $upload['error']]]);
}

// Keep the old image unless a new one was uploaded or removal was requested.
$imageFile = $existing['image'];
if ($upload['file'] !== null) {
    $imageFile = $upload['file'];
} elseif (($_POST['remove_image'] ?? '') === '1') {
    $imageFile = null;
}

update_project($id, $project, $imageFile);

// Delete the old file only after the database was updated successfully.
if ($existing['image'] && $existing['image'] !== $imageFile) {
    delete_project_image($existing['image']);
}

send_json(200, ['success' => true, 'message' => 'Project updated.', 'project' => project_to_array(find_project($id))]);
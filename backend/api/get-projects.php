<?php
/**
 * ------------------------------------------------------------------
 *  GET /api/get-projects.php   — public endpoint
 * ------------------------------------------------------------------
 *  Returns the projects saved in the admin panel for the "Our Work"
 *  page. Only real saved data is returned — when the table is empty
 *  the list is empty and the website shows an elegant empty state.
 *
 *  Response: { "success": true, "projects": [ {id, title, location,
 *              description, image_url, created_at}, ... ] }
 * ------------------------------------------------------------------
 */

define('IS_API', true);
require_once __DIR__ . '/../includes/bootstrap.php';

apply_cors(['GET']);
require_method('GET');

// SELECT every project (newest first) and convert each row for JSON.
$projects = array_map('project_to_array', list_projects());

header('Cache-Control: public, max-age=60');
http_response_code(200);
header('Content-Type: application/json; charset=utf-8');
echo json_encode(['success' => true, 'count' => count($projects), 'projects' => $projects], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

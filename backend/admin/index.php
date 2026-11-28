<?php
/**
 * http://localhost/vijay-api/admin/  → dashboard (or login / setup).
 */
require_once __DIR__ . '/../includes/bootstrap.php';
start_admin_session();
header('Location: ' . (is_admin_logged_in() ? 'dashboard.php' : (admin_count() === 0 ? 'setup.php' : 'login.php')));
exit;
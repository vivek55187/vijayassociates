<?php
/**
 * LOGOUT — accepts only POST with a valid CSRF token, so another
 * website cannot log the admin out with a hidden link.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
start_admin_session();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_is_valid()) {
    logout_admin();          // removes session data and the cookie
    session_start();         // a fresh, empty session just for the message below
    set_flash('success', 'You have been logged out.');
}

header('Location: login.php');
exit;
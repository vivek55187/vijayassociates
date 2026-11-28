<?php
/**
 * Loads everything a backend page needs, in the right order.
 * Every API endpoint and admin page starts with:
 *
 *     require_once __DIR__ . '/../includes/bootstrap.php';
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/rate_limit.php';
require_once __DIR__ . '/enquiries.php';
require_once __DIR__ . '/projects.php';
require_once __DIR__ . '/mailer.php';
require_once __DIR__ . '/admin_auth.php';

/**
 * Turns any unexpected error in an API endpoint into a clean JSON
 * answer. The real error is written to the log, never shown.
 */
if (defined('IS_API') && IS_API) {
    set_exception_handler(function (Throwable $exception): void {
        error_log('[api] ' . $exception->getMessage() . ' in ' . $exception->getFile() . ':' . $exception->getLine());
        send_json(500, ['success' => false, 'message' => 'Something went wrong on our side. Please try again.']);
    });
}

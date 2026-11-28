<?php
/**
 * ------------------------------------------------------------------
 *  CORS — Cross-Origin Resource Sharing
 * ------------------------------------------------------------------
 *  The React website (e.g. http://localhost:5173 or the Vercel domain)
 *  and this PHP API live on different "origins". Browsers block such
 *  requests unless the API says which origins are allowed.
 *
 *  We never use the wildcard "*": only the origins listed in
 *  ALLOWED_ORIGINS (config.php / .env) receive permission.
 * ------------------------------------------------------------------
 */

/** The address of this backend itself (same-origin requests are always fine). */
function own_origin(): string
{
    return (is_https() ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
}

function origin_is_allowed(string $origin): bool
{
    return $origin === own_origin() || in_array($origin, ALLOWED_ORIGINS, true);
}

/**
 * Adds the CORS headers and answers the browser's "preflight" OPTIONS request.
 *
 * @param array $methods         HTTP methods this endpoint accepts
 * @param bool  $withCredentials true for admin endpoints that use the session cookie
 */
function apply_cors(array $methods, bool $withCredentials = false): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($origin !== '') {
        if (origin_is_allowed($origin)) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Vary: Origin');
            header('Access-Control-Allow-Methods: ' . implode(', ', array_merge($methods, ['OPTIONS'])));
            header('Access-Control-Allow-Headers: Content-Type, Accept, X-CSRF-Token');
            header('Access-Control-Max-Age: 600');
            if ($withCredentials) {
                header('Access-Control-Allow-Credentials: true');
            }
        } elseif ($withCredentials) {
            // Authenticated endpoints refuse unknown websites completely.
            send_json(403, ['success' => false, 'message' => 'This origin is not allowed.']);
        }
    }

    // The browser sends OPTIONS first to ask for permission — answer and stop.
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

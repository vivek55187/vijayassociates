<?php
/**
 * Small helper functions shared by the API and the admin panel.
 */

/**
 * Sends a JSON response with an HTTP status code and stops the script.
 * Every API answer has the same shape:  { "success": true|false, "message": "...", ... }
 */
function send_json(int $statusCode, array $payload): never
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Stops the request unless it uses the expected HTTP method (GET, POST…). */
function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $method) {
        header('Allow: ' . $method);
        send_json(405, ['success' => false, 'message' => "Only $method requests are allowed."]);
    }
}

/**
 * Reads the JSON body sent by fetch() and returns it as an array.
 * (Data sent as JSON is not available in $_POST, so we read php://input.)
 */
function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 20000) {
        send_json(413, ['success' => false, 'message' => 'The request is too large.']);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        send_json(400, ['success' => false, 'message' => 'Invalid request data. JSON was expected.']);
    }
    return $data;
}

/**
 * Cleans a text value: converts to string, removes invisible control
 * characters and surrounding spaces.
 */
function clean_text(mixed $value, bool $multiLine = false): string
{
    if (!is_scalar($value)) {
        return '';
    }
    $text = (string) $value;
    $text = $multiLine
        ? preg_replace('/[^\P{C}\n\t]/u', '', str_replace("\r\n", "\n", $text))   // keep new lines in messages
        : preg_replace('/\p{C}/u', '', $text);
    return trim((string) $text);
}

/** Length of a string in characters (works with Hindi and other Unicode text). */
function text_length(string $text): int
{
    return mb_strlen($text, 'UTF-8');
}

/** Escapes text before printing it inside HTML — prevents XSS attacks. */
function e(?string $text): string
{
    return htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** The visitor's IP address (used only for rate limiting, stored as a hash). */
function client_ip(): string
{
    $remote = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!TRUST_PROXY) {
        return $remote;
    }
    // Behind a proxy (Railway), REMOTE_ADDR is the proxy itself. X-Real-IP is
    // set by the proxy; otherwise use the LAST X-Forwarded-For entry — the one
    // the proxy added. Earlier entries can be faked by the visitor.
    $candidates = [];
    if (!empty($_SERVER['HTTP_X_REAL_IP'])) {
        $candidates[] = trim($_SERVER['HTTP_X_REAL_IP']);
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = array_map('trim', explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']));
        $candidates[] = end($parts);
    }
    foreach ($candidates as $candidate) {
        if (filter_var($candidate, FILTER_VALIDATE_IP)) {
            return $candidate;
        }
    }
    return $remote;
}

function is_https(): bool
{
    if ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (int) ($_SERVER['SERVER_PORT'] ?? 0) === 443) {
        return true;
    }
    // Many hosts put HTTPS on a proxy / load balancer in front of PHP.
    // Trust its header only when TRUST_PROXY=1 is set in .env.
    $forwardedProto = strtolower(trim(explode(',', $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')[0]));
    return TRUST_PROXY && $forwardedProto === 'https';
}

/**
 * Web address of the backend folder, e.g. http://localhost/vijay-api
 * Uses PUBLIC_BASE_URL when it is configured.
 */
function backend_base_url(): string
{
    if (PUBLIC_BASE_URL !== '') {
        return PUBLIC_BASE_URL;
    }
    $scheme = is_https() ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    return $scheme . '://' . $host . backend_base_path();
}

/** Path part of the backend address, e.g. "/vijay-api". */
function backend_base_path(): string
{
    $scriptFolder = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
    // Remove the trailing "/api", "/api/admin" or "/admin" part.
    $base = preg_replace('#/(api|admin|database)(/.*)?$#', '', $scriptFolder);
    return rtrim((string) $base, '/');
}

/** Formats a database date for display, e.g. "29 Nov 2026, 3:15 PM". */
function format_datetime(?string $value): string
{
    if (!$value) {
        return '—';
    }
    $time = strtotime($value);
    return $time ? date('j M Y, g:i A', $time) : '—';
}

/** Formats an Indian phone number for display: +91 70525 63221 */
function format_phone(?string $phone): string
{
    $digits = preg_replace('/\D/', '', (string) $phone);
    if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
        $digits = substr($digits, 2);
    }
    if (strlen($digits) === 10) {
        return '+91 ' . substr($digits, 0, 5) . ' ' . substr($digits, 5);
    }
    return (string) $phone;
}

/** Digits only, with the 91 country code — used for tel: and WhatsApp links. */
function phone_for_links(?string $phone): string
{
    $digits = preg_replace('/\D/', '', (string) $phone);
    if (strlen($digits) === 11 && str_starts_with($digits, '0')) {
        $digits = substr($digits, 1);
    }
    if (strlen($digits) === 10) {
        $digits = '91' . $digits;
    }
    return $digits;
}

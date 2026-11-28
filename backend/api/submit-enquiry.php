<?php
/**
 * ------------------------------------------------------------------
 *  POST /api/submit-enquiry.php   — public endpoint
 * ------------------------------------------------------------------
 *  Receives the contact form from the React website as JSON:
 *
 *    { "name": "...", "email": "...", "phone": "...",
 *      "service_type": "Buy a Property", "message": "...", "source": "Contact" }
 *
 *  Steps:
 *   1. allow only POST requests from permitted websites (CORS)
 *   2. stop spam with a rate limit
 *   3. validate and clean every field (server-side validation)
 *   4. reject an identical enquiry sent twice within 15 minutes
 *   5. INSERT the enquiry with a PDO prepared statement
 *   6. optionally e-mail the business
 *   7. answer with JSON and the right HTTP status code
 * ------------------------------------------------------------------
 */

define('IS_API', true);
require_once __DIR__ . '/../includes/bootstrap.php';

apply_cors(['POST']);
require_method('POST');

// 2. Rate limit — at most ENQUIRY_RATE_LIMIT enquiries per visitor per window.
if (is_rate_limited('enquiry', ENQUIRY_RATE_LIMIT, ENQUIRY_RATE_WINDOW_SECONDS)) {
    header('Retry-After: ' . ENQUIRY_RATE_WINDOW_SECONDS);
    send_json(429, [
        'success' => false,
        'message' => 'You have sent several enquiries in a short time. Please wait a few minutes, or call us directly.',
    ]);
}

// 3. Read and validate the data.
$input = read_json_body();

// Hidden "website" field: real visitors leave it empty, spam bots fill it in.
if (!empty($input['website'])) {
    send_json(400, ['success' => false, 'message' => 'Your enquiry could not be accepted.']);
}

[$enquiry, $errors] = validate_enquiry($input);

if ($errors) {
    send_json(422, [
        'success' => false,
        'message' => 'Please correct the highlighted fields.',
        'errors'  => $errors,     // field name => message, shown next to each input
    ]);
}

// 4. Duplicate protection (e.g. a double click or a page refresh).
if (is_duplicate_enquiry($enquiry)) {
    send_json(409, [
        'success' => false,
        'message' => 'We have already received this enquiry. Our team will contact you shortly.',
    ]);
}

// 5. Save it.
record_attempt('enquiry');
$enquiryId = create_enquiry($enquiry);

// 6. Optional e-mail notification. Its result is reported honestly and
//    never affects whether the enquiry was saved.
$notification = notify_new_enquiry($enquiry, $enquiryId);
if ($notification === 'failed') {
    error_log('[enquiry] Saved enquiry ' . $enquiryId . ' but the e-mail notification failed.');
}

// 7. Success.
send_json(201, [
    'success'      => true,
    'message'      => 'Thank you, ' . explode(' ', $enquiry['name'])[0] . '. Your enquiry has been received — our team will contact you shortly.',
    'reference'    => enquiry_reference($enquiryId),
    'notification' => $notification,   // "sent", "failed" or "disabled"
]);

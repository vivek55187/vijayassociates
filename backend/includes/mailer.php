<?php
/**
 * ------------------------------------------------------------------
 *  OPTIONAL E-MAIL NOTIFICATION (SMTP)
 * ------------------------------------------------------------------
 *  When a new enquiry is saved, the business can receive an e-mail.
 *  This file contains a very small SMTP client written in plain PHP,
 *  so no extra library is needed.
 *
 *  It is OFF until SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD and
 *  MAIL_FROM are set in backend/.env (see .env.example).
 *  The enquiry is always saved first; a failed e-mail never stops it.
 * ------------------------------------------------------------------
 */

function smtp_is_configured(): bool
{
    return SMTP_HOST !== '' && MAIL_FROM !== '' && filter_var(MAIL_FROM, FILTER_VALIDATE_EMAIL) !== false;
}

/**
 * Sends a notification about a new enquiry.
 * Returns "sent", "failed" or "disabled" — the caller never pretends
 * an e-mail was sent when it was not.
 */
function notify_new_enquiry(array $enquiry, int $enquiryId): string
{
    if (!smtp_is_configured()) {
        return 'disabled';
    }

    $subject = 'New enquiry ' . enquiry_reference($enquiryId) . ' — ' . $enquiry['service_type'];
    $body = "A new enquiry was submitted on the Vijay Associates website.\n\n"
        . 'Reference:     ' . enquiry_reference($enquiryId) . "\n"
        . 'Name:          ' . $enquiry['name'] . "\n"
        . 'Email:         ' . $enquiry['email'] . "\n"
        . 'Contact no.:   ' . format_phone($enquiry['phone']) . "\n"
        . 'Service:       ' . $enquiry['service_type'] . "\n"
        . 'Submitted on:  ' . date('j M Y, g:i A') . ' (IST)' . "\n"
        . 'Page:          ' . $enquiry['source_page'] . "\n\n"
        . "Message:\n" . $enquiry['message'] . "\n";

    return smtp_send(NOTIFY_EMAIL, $subject, $body, $enquiry['email']) ? 'sent' : 'failed';
}

/** Removes line breaks so a value cannot inject extra e-mail headers. */
function mail_header_safe(string $value): string
{
    return trim(str_replace(["\r", "\n"], ' ', $value));
}

/** Reads one complete SMTP reply (replies can span several lines). */
function smtp_read($socket): string
{
    $reply = '';
    while (($line = fgets($socket, 515)) !== false) {
        $reply .= $line;
        // A line like "250 OK" (space after the code) is the last line of the reply.
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }
    return $reply;
}

/** Sends one SMTP command and checks the reply code. */
function smtp_command($socket, string $command, array $expectedCodes): string
{
    if ($command !== '') {
        fwrite($socket, $command . "\r\n");
    }
    $reply = smtp_read($socket);
    $code = (int) substr($reply, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        $commandName = $command === '' ? 'connect' : strtok($command, ' ');
        throw new RuntimeException("SMTP $commandName failed: " . trim($reply));
    }
    return $reply;
}

/** Sends a plain-text e-mail through the configured SMTP server. */
function smtp_send(string $to, string $subject, string $body, ?string $replyTo = null): bool
{
    $transport = SMTP_ENCRYPTION === 'ssl' ? 'ssl://' : 'tcp://';
    $context = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]);
    $socket = @stream_socket_client($transport . SMTP_HOST . ':' . SMTP_PORT, $errorNumber, $errorText, 15, STREAM_CLIENT_CONNECT, $context);

    if (!$socket) {
        error_log("[mail] Could not connect to SMTP server: $errorText ($errorNumber)");
        return false;
    }
    stream_set_timeout($socket, 15);

    try {
        $hostName = 'vijayassociates.website';
        smtp_command($socket, '', [220]);
        smtp_command($socket, "EHLO $hostName", [250]);

        if (SMTP_ENCRYPTION === 'tls') {
            smtp_command($socket, 'STARTTLS', [220]);
            $cryptoMethods = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
            if (!stream_socket_enable_crypto($socket, true, $cryptoMethods)) {
                throw new RuntimeException('Could not start TLS encryption.');
            }
            smtp_command($socket, "EHLO $hostName", [250]);
        }

        if (SMTP_USERNAME !== '') {
            smtp_command($socket, 'AUTH LOGIN', [334]);
            smtp_command($socket, base64_encode(SMTP_USERNAME), [334]);
            smtp_command($socket, base64_encode(SMTP_PASSWORD), [235]);
        }

        smtp_command($socket, 'MAIL FROM:<' . mail_header_safe(MAIL_FROM) . '>', [250]);
        smtp_command($socket, 'RCPT TO:<' . mail_header_safe($to) . '>', [250, 251]);
        smtp_command($socket, 'DATA', [354]);

        $headers = [
            'Date: ' . date('r'),
            'From: =?UTF-8?B?' . base64_encode(MAIL_FROM_NAME) . '?= <' . mail_header_safe(MAIL_FROM) . '>',
            'To: <' . mail_header_safe($to) . '>',
            'Subject: =?UTF-8?B?' . base64_encode(mail_header_safe($subject)) . '?=',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        ];
        if ($replyTo !== null && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
            $headers[] = 'Reply-To: <' . mail_header_safe($replyTo) . '>';
        }

        // Lines starting with "." must be doubled ("dot-stuffing") — SMTP rule.
        $normalisedBody = preg_replace("/\r\n|\r|\n/", "\r\n", $body);
        $normalisedBody = preg_replace('/^\./m', '..', $normalisedBody);

        fwrite($socket, implode("\r\n", $headers) . "\r\n\r\n" . $normalisedBody . "\r\n.\r\n");
        smtp_command($socket, '', [250]);

        try {
            smtp_command($socket, 'QUIT', [221]);
        } catch (RuntimeException) {
            // The message is already accepted; a QUIT problem does not matter.
        }
        return true;
    } catch (Throwable $exception) {
        error_log('[mail] ' . $exception->getMessage());
        return false;
    } finally {
        fclose($socket);
    }
}

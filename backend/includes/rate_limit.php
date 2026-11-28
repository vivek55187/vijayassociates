<?php
/**
 * ------------------------------------------------------------------
 *  RATE LIMITING
 * ------------------------------------------------------------------
 *  Stops one computer from sending hundreds of enquiries (spam) or
 *  guessing admin passwords. Every attempt is written to the
 *  rate_limits table; we count recent attempts before allowing more.
 *
 *  The IP address is stored only as a one-way hash (SHA-256), so the
 *  table does not keep visitors' real IP addresses.
 * ------------------------------------------------------------------
 */

function hashed_client_ip(): string
{
    return hash('sha256', APP_KEY . '|' . client_ip());
}

/** Number of attempts for an action from this visitor within the last N seconds. */
function count_recent_attempts(string $action, int $windowSeconds): int
{
    $statement = db()->prepare(
        'SELECT COUNT(*) FROM rate_limits
         WHERE action = :action AND ip_hash = :ip_hash
           AND created_at > (NOW() - INTERVAL :seconds SECOND)'
    );
    $statement->execute([
        ':action'  => $action,
        ':ip_hash' => hashed_client_ip(),
        ':seconds' => $windowSeconds,
    ]);
    return (int) $statement->fetchColumn();
}

function is_rate_limited(string $action, int $maxAttempts, int $windowSeconds): bool
{
    return count_recent_attempts($action, $windowSeconds) >= $maxAttempts;
}

function record_attempt(string $action): void
{
    $statement = db()->prepare('INSERT INTO rate_limits (action, ip_hash) VALUES (:action, :ip_hash)');
    $statement->execute([':action' => $action, ':ip_hash' => hashed_client_ip()]);

    // Occasionally remove rows older than one day so the table stays small.
    if (random_int(1, 50) === 1) {
        db()->exec('DELETE FROM rate_limits WHERE created_at < (NOW() - INTERVAL 1 DAY)');
    }
}

/** Removes this visitor's attempts for an action (e.g. after a successful login). */
function clear_attempts(string $action): void
{
    $statement = db()->prepare('DELETE FROM rate_limits WHERE action = :action AND ip_hash = :ip_hash');
    $statement->execute([':action' => $action, ':ip_hash' => hashed_client_ip()]);
}

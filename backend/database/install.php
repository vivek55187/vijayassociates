<?php
/**
 * ------------------------------------------------------------------
 *  DATABASE INSTALL / UPGRADE  (command line only)
 * ------------------------------------------------------------------
 *  1. Creates any missing tables from vijay_associates_hosting.sql
 *     (CREATE TABLE IF NOT EXISTS — existing tables and rows are
 *     never touched or deleted).
 *  2. Runs migrate.php to add any missing columns / indexes.
 *
 *  Safe to run on every start-up. The Docker image runs it
 *  automatically when AUTO_MIGRATE=1 (the default on Railway).
 *
 *      php database/install.php
 * ------------------------------------------------------------------
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Run this script from the command line.');
}

require_once __DIR__ . '/../config/database.php';

$sql = file_get_contents(__DIR__ . '/vijay_associates_hosting.sql');
// Remove "-- comment" lines, then split into single statements.
$sql = preg_replace('/^\s*--.*$/m', '', $sql);
$statements = array_filter(array_map('trim', explode(';', $sql)));

echo "Installing tables in '" . DB_NAME . "'…\n";
foreach ($statements as $statement) {
    if (!preg_match('/^CREATE TABLE IF NOT EXISTS\s+`?(\w+)/i', $statement, $match)) {
        continue; // only CREATE TABLE IF NOT EXISTS is ever executed here
    }
    db()->exec($statement);
    echo "  [ok]   table {$match[1]}\n";
}

// Bring older databases up to date (adds columns such as service_type).
require __DIR__ . '/migrate.php';

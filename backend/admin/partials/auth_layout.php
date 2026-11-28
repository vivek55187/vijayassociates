<?php
/**
 * Minimal centred layout for the login and setup pages.
 * Usage:  auth_page_start('Log in');  …form…  auth_page_end();
 */

function auth_page_start(string $title): void
{
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
    header('Cache-Control: no-store');
    ?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title><?= e($title) ?> — Vijay Associates Admin</title>
    <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
    <link rel="stylesheet" href="assets/admin.css?v=<?= filemtime(__DIR__ . '/../assets/admin.css') ?>">
</head>
<body class="auth-body">
<main class="auth-card">
    <div class="auth-brand">
        <img src="assets/va-monogram.svg" alt="" width="64" height="50">
        <p class="eyebrow">Vijay Associates · Est. 2005</p>
    </div>
    <h1><?= e($title) ?></h1>
    <?php
}

function auth_page_end(): void
{
    ?>
</main>
<p class="auth-foot">Admin panel · Vijay Associates, Gorakhpur</p>
</body>
</html>
    <?php
}

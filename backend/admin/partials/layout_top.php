<?php
/**
 * Top half of every logged-in admin page: <head>, sidebar and page header.
 * Before including, set:  $pageTitle = 'Dashboard';  $activeNav = 'dashboard';
 */

// Security headers for the admin panel.
header('X-Frame-Options: DENY');                         // cannot be shown inside another site's frame
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
header('Cache-Control: no-store');

$admin = current_admin();
$flash = take_flash();
$navItems = [
    'dashboard' => ['href' => 'dashboard.php', 'label' => 'Dashboard', 'icon' => 'M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z'],
    'enquiries' => ['href' => 'enquiries.php', 'label' => 'Enquiries', 'icon' => 'M4 4h16v12H5.2L4 17.2V4Zm2 4h12M6 11h8'],
    'projects'  => ['href' => 'projects.php',  'label' => 'Projects',  'icon' => 'M3 21V9l9-6 9 6v12h-6v-7H9v7H3Z'],
];
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title><?= e($pageTitle ?? 'Admin') ?> — Vijay Associates Admin</title>
    <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
    <link rel="stylesheet" href="assets/admin.css?v=<?= filemtime(__DIR__ . '/../assets/admin.css') ?>">
    <script src="assets/admin.js?v=<?= filemtime(__DIR__ . '/../assets/admin.js') ?>" defer></script>
</head>
<body class="admin-body">
<div class="admin-shell">
    <aside class="sidebar" id="sidebar">
        <a class="brand" href="dashboard.php">
            <img src="assets/va-monogram.svg" alt="" width="44" height="35">
            <span>
                <strong>Vijay Associates</strong>
                <small>Admin panel</small>
            </span>
        </a>

        <nav class="side-nav" aria-label="Admin navigation">
            <?php foreach ($navItems as $key => $item): ?>
                <a href="<?= e($item['href']) ?>" class="<?= ($activeNav ?? '') === $key ? 'is-active' : '' ?>"
                   <?= ($activeNav ?? '') === $key ? 'aria-current="page"' : '' ?>>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="<?= $item['icon'] ?>"/></svg>
                    <?= e($item['label']) ?>
                </a>
            <?php endforeach; ?>
        </nav>

        <div class="sidebar-foot">
            <p class="signed-in">Signed in as<br><strong><?= e($admin['username']) ?></strong></p>
            <form method="post" action="logout.php">
                <?= csrf_field() ?>
                <button type="submit" class="btn btn-ghost btn-block">Log out</button>
            </form>
        </div>
    </aside>

    <div class="main">
        <header class="topbar">
            <button type="button" class="menu-toggle" data-toggle-sidebar aria-controls="sidebar" aria-expanded="false">
                <span></span><span></span><span class="sr-only">Menu</span>
            </button>
            <h1><?= e($pageTitle ?? 'Admin') ?></h1>
            <?php if (!empty($headerAction)): ?>
                <div class="topbar-action"><?= $headerAction ?></div>
            <?php endif; ?>
        </header>

        <main class="content" id="content">
            <?php if ($flash): ?>
                <div class="alert alert-<?= e($flash['type']) ?>" role="status"><?= e($flash['message']) ?></div>
            <?php endif; ?>

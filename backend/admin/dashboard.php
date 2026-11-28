<?php
/**
 * DASHBOARD — real numbers from the database (no static values).
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_admin_page();

$stats = enquiry_statistics();        // SELECT COUNT(*) … grouped by status
$totalProjects = count_projects();    // SELECT COUNT(*) FROM projects
$byService = enquiries_by_service();
$recent = search_enquiries([], 1, 6)['rows'];

$pageTitle = 'Dashboard';
$activeNav = 'dashboard';
require __DIR__ . '/partials/layout_top.php';

$cards = [
    ['label' => 'Total enquiries',     'value' => $stats['total'],     'href' => 'enquiries.php',                   'tone' => 'neutral'],
    ['label' => 'New enquiries',       'value' => $stats['new'],       'href' => 'enquiries.php?status=New',        'tone' => 'new'],
    ['label' => 'Contacted',           'value' => $stats['contacted'], 'href' => 'enquiries.php?status=Contacted',  'tone' => 'contacted'],
    ['label' => 'Resolved',            'value' => $stats['resolved'],  'href' => 'enquiries.php?status=Resolved',   'tone' => 'resolved'],
    ['label' => 'Total projects',      'value' => $totalProjects,      'href' => 'projects.php',                    'tone' => 'neutral'],
];
?>
<section class="stat-grid" aria-label="Summary">
    <?php foreach ($cards as $card): ?>
        <a class="stat-card tone-<?= e($card['tone']) ?>" href="<?= e($card['href']) ?>">
            <span class="stat-label"><?= e($card['label']) ?></span>
            <span class="stat-value"><?= number_format($card['value']) ?></span>
        </a>
    <?php endforeach; ?>
</section>

<div class="dash-grid">
    <section class="panel">
        <div class="panel-head">
            <h2>Latest enquiries</h2>
            <a href="enquiries.php" class="link">View all</a>
        </div>
        <?php if (!$recent): ?>
            <div class="empty-state">
                <p><strong>No enquiries yet.</strong></p>
                <p class="muted">Enquiries sent from the website's contact form will appear here.</p>
            </div>
        <?php else: ?>
            <div class="table-wrap">
                <table class="table">
                    <thead><tr><th>Name</th><th>Service</th><th>Status</th><th>Received</th></tr></thead>
                    <tbody>
                    <?php foreach ($recent as $row): ?>
                        <tr>
                            <td><a class="row-link" href="enquiry.php?id=<?= (int) $row['id'] ?>"><?= e($row['name']) ?></a><br><small class="muted"><?= e($row['email']) ?></small></td>
                            <td><?= e($row['service_type'] ?? '—') ?></td>
                            <td><span class="badge badge-<?= strtolower(e($row['status'])) ?>"><?= e($row['status']) ?></span></td>
                            <td class="nowrap"><?= e(format_datetime($row['created_at'])) ?></td>
                        </tr>
                    <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </section>

    <section class="panel">
        <div class="panel-head"><h2>Enquiries by service</h2></div>
        <?php if (!$byService): ?>
            <p class="muted">No data yet.</p>
        <?php else: ?>
            <ul class="bar-list">
                <?php foreach ($byService as $item): ?>
                    <li>
                        <div class="bar-label"><span><?= e($item['service']) ?></span><strong><?= (int) $item['total'] ?></strong></div>
                        <progress max="<?= max(1, $stats['total']) ?>" value="<?= (int) $item['total'] ?>"><?= (int) $item['total'] ?></progress>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
        <div class="quick-links">
            <a class="btn btn-primary" href="project-form.php">Add a project</a>
            <a class="btn btn-ghost" href="enquiries.php?status=New">Review new enquiries</a>
        </div>
    </section>
</div>
<?php require __DIR__ . '/partials/layout_bottom.php';

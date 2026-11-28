<?php
/**
 * ENQUIRY MANAGEMENT
 *  GET  → list with search (name/email), filters (service, status) and pagination
 *  POST → action=status  (UPDATE the status)
 *         action=delete  (DELETE after the admin confirms)
 * After a POST we redirect back (Post/Redirect/Get), so refreshing the
 * page never repeats the action.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_admin_page();

// ---------- Handle actions (POST) ----------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $returnTo = (string) ($_POST['return_to'] ?? 'enquiries.php');
    if (!preg_match('#^enquir(y|ies)\.php(\?[^\s]*)?$#', $returnTo)) {
        $returnTo = 'enquiries.php';
    }

    if (!csrf_is_valid()) {
        set_flash('error', 'Security token expired. Please try again.');
    } else {
        $id = (int) ($_POST['id'] ?? 0);
        $action = $_POST['action'] ?? '';

        if ($action === 'status') {
            $status = (string) ($_POST['status'] ?? '');
            if (update_enquiry_status($id, $status)) {
                set_flash('success', 'Enquiry ' . enquiry_reference($id) . ' marked as ' . $status . '.');
            } else {
                set_flash('error', 'The status could not be changed.');
            }
        } elseif ($action === 'delete') {
            if (delete_enquiry($id)) {
                set_flash('success', 'Enquiry ' . enquiry_reference($id) . ' was deleted.');
                if (str_starts_with($returnTo, 'enquiry.php')) {
                    $returnTo = 'enquiries.php';   // the detail page no longer exists
                }
            } else {
                set_flash('error', 'The enquiry was not found.');
            }
        }
    }
    header('Location: ' . $returnTo);
    exit;
}

// ---------- List (GET) ----------
$filters = [
    'q'       => clean_text($_GET['q'] ?? ''),
    'service' => clean_text($_GET['service'] ?? ''),
    'status'  => clean_text($_GET['status'] ?? ''),
];
$page = max(1, (int) ($_GET['page'] ?? 1));
$result = search_enquiries($filters, $page);
$hasFilters = $filters['q'] !== '' || $filters['service'] !== '' || $filters['status'] !== '';

/** Builds a URL that keeps the current filters. */
function list_url(array $filters, int $page): string
{
    $query = array_filter($filters + ['page' => $page > 1 ? $page : null], fn ($v) => $v !== '' && $v !== null);
    return 'enquiries.php' . ($query ? '?' . http_build_query($query) : '');
}
$currentUrl = list_url($filters, $result['page']);

$pageTitle = 'Enquiries';
$activeNav = 'enquiries';
require __DIR__ . '/partials/layout_top.php';
?>
<form class="filters" method="get" action="enquiries.php" role="search">
    <label class="field field-search">
        <span class="sr-only">Search by name or email</span>
        <input type="search" name="q" value="<?= e($filters['q']) ?>" placeholder="Search name or email…">
    </label>
    <label class="field">
        <span class="sr-only">Service type</span>
        <select name="service">
            <option value="">All services</option>
            <?php foreach (SERVICE_TYPES as $service): ?>
                <option value="<?= e($service) ?>" <?= $filters['service'] === $service ? 'selected' : '' ?>><?= e($service) ?></option>
            <?php endforeach; ?>
        </select>
    </label>
    <label class="field">
        <span class="sr-only">Status</span>
        <select name="status">
            <option value="">All statuses</option>
            <?php foreach (ENQUIRY_STATUSES as $status): ?>
                <option value="<?= e($status) ?>" <?= $filters['status'] === $status ? 'selected' : '' ?>><?= e($status) ?></option>
            <?php endforeach; ?>
        </select>
    </label>
    <button type="submit" class="btn btn-primary">Apply</button>
    <?php if ($hasFilters): ?><a class="btn btn-ghost" href="enquiries.php">Clear</a><?php endif; ?>
</form>

<p class="result-count muted">
    <?= number_format($result['total']) ?> enquir<?= $result['total'] === 1 ? 'y' : 'ies' ?><?= $hasFilters ? ' match your filters' : '' ?>
</p>

<?php if (!$result['rows']): ?>
    <div class="panel empty-state">
        <p><strong><?= $hasFilters ? 'No enquiries match these filters.' : 'No enquiries yet.' ?></strong></p>
        <p class="muted"><?= $hasFilters ? 'Try a different search or clear the filters.' : 'New enquiries from the website will appear here.' ?></p>
    </div>
<?php else: ?>
    <div class="panel table-wrap">
        <table class="table">
            <thead>
            <tr>
                <th class="col-ref">Ref.</th><th>Customer</th><th>Phone</th><th>Service</th><th>Received</th><th>Status</th><th><span class="sr-only">Actions</span></th>
            </tr>
            </thead>
            <tbody>
            <?php foreach ($result['rows'] as $row): ?>
                <tr>
                    <td class="nowrap muted col-ref"><?= e(enquiry_reference((int) $row['id'])) ?></td>
                    <td>
                        <a class="row-link" href="enquiry.php?id=<?= (int) $row['id'] ?>"><?= e($row['name']) ?></a><br>
                        <small class="muted"><?= e($row['email']) ?></small>
                    </td>
                    <td class="nowrap"><?= e(format_phone($row['phone'])) ?></td>
                    <td><?= e($row['service_type'] ?? '—') ?></td>
                    <td class="nowrap"><?= e(format_datetime($row['created_at'])) ?></td>
                    <td>
                        <form method="post" action="enquiries.php" class="inline-form" data-status-form>
                            <?= csrf_field() ?>
                            <input type="hidden" name="action" value="status">
                            <input type="hidden" name="id" value="<?= (int) $row['id'] ?>">
                            <input type="hidden" name="return_to" value="<?= e($currentUrl) ?>">
                            <label class="sr-only" for="status-<?= (int) $row['id'] ?>">Status</label>
                            <select id="status-<?= (int) $row['id'] ?>" name="status" class="status-select status-<?= strtolower(e($row['status'])) ?>" data-auto-submit>
                                <?php foreach (ENQUIRY_STATUSES as $status): ?>
                                    <option value="<?= e($status) ?>" <?= $row['status'] === $status ? 'selected' : '' ?>><?= e($status) ?></option>
                                <?php endforeach; ?>
                            </select>
                            <noscript><button type="submit" class="btn btn-small">Save</button></noscript>
                        </form>
                    </td>
                    <td class="actions">
                        <a class="btn btn-small btn-ghost" href="enquiry.php?id=<?= (int) $row['id'] ?>">View</a>
                        <form method="post" action="enquiries.php" class="inline-form"
                              data-confirm="Delete the enquiry from <?= e($row['name']) ?>? This cannot be undone.">
                            <?= csrf_field() ?>
                            <input type="hidden" name="action" value="delete">
                            <input type="hidden" name="id" value="<?= (int) $row['id'] ?>">
                            <input type="hidden" name="return_to" value="<?= e($currentUrl) ?>">
                            <button type="submit" class="btn btn-small btn-danger">Delete</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>

    <?php if ($result['pages'] > 1): ?>
        <nav class="pagination" aria-label="Pages">
            <?php if ($result['page'] > 1): ?>
                <a href="<?= e(list_url($filters, $result['page'] - 1)) ?>">← Previous</a>
            <?php endif; ?>
            <?php for ($p = 1; $p <= $result['pages']; $p++): ?>
                <?php if ($p === $result['page']): ?>
                    <span class="is-current" aria-current="page"><?= $p ?></span>
                <?php elseif ($p === 1 || $p === $result['pages'] || abs($p - $result['page']) <= 2): ?>
                    <a href="<?= e(list_url($filters, $p)) ?>"><?= $p ?></a>
                <?php elseif (abs($p - $result['page']) === 3): ?>
                    <span class="gap">…</span>
                <?php endif; ?>
            <?php endfor; ?>
            <?php if ($result['page'] < $result['pages']): ?>
                <a href="<?= e(list_url($filters, $result['page'] + 1)) ?>">Next →</a>
            <?php endif; ?>
        </nav>
    <?php endif; ?>
<?php endif; ?>
<?php require __DIR__ . '/partials/layout_bottom.php';

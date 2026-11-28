<?php
/**
 * ENQUIRY DETAILS — the complete enquiry, quick reply links,
 * status change and delete. Actions are handled by enquiries.php.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_admin_page();

$id = (int) ($_GET['id'] ?? 0);
$enquiry = $id > 0 ? find_enquiry($id) : null;

if ($enquiry === null) {
    http_response_code(404);
    set_flash('error', 'That enquiry was not found.');
    header('Location: enquiries.php');
    exit;
}

$reference = enquiry_reference($id);
$phoneDigits = phone_for_links($enquiry['phone']);
$mailSubject = rawurlencode('Re: your enquiry ' . $reference . ' — Vijay Associates');
$whatsAppText = rawurlencode('Hello ' . $enquiry['name'] . ', this is Vijay Associates regarding your enquiry ' . $reference . '.');

$pageTitle = 'Enquiry ' . $reference;
$activeNav = 'enquiries';
$headerAction = '<a class="btn btn-ghost btn-small" href="enquiries.php">← All enquiries</a>';
require __DIR__ . '/partials/layout_top.php';
?>
<div class="detail-grid">
    <section class="panel">
        <div class="panel-head">
            <h2><?= e($enquiry['name']) ?></h2>
            <span class="badge badge-<?= strtolower(e($enquiry['status'])) ?>"><?= e($enquiry['status']) ?></span>
        </div>

        <dl class="details">
            <div><dt>Email</dt><dd><a href="mailto:<?= e($enquiry['email']) ?>?subject=<?= $mailSubject ?>"><?= e($enquiry['email']) ?></a></dd></div>
            <div><dt>Contact number</dt><dd><a href="tel:+<?= e($phoneDigits) ?>"><?= e(format_phone($enquiry['phone'])) ?></a></dd></div>
            <div><dt>Service type</dt><dd><?= e($enquiry['service_type'] ?? 'Not specified') ?></dd></div>
            <div><dt>Submitted</dt><dd><?= e(format_datetime($enquiry['created_at'])) ?></dd></div>
            <div><dt>Sent from</dt><dd><?= e($enquiry['source_page'] ?? '—') ?></dd></div>
            <?php if (!empty($enquiry['updated_at'])): ?>
                <div><dt>Last updated</dt><dd><?= e(format_datetime($enquiry['updated_at'])) ?></dd></div>
            <?php endif; ?>
        </dl>

        <h3 class="section-label">Message</h3>
        <div class="message-box"><?= nl2br(e($enquiry['message'])) ?></div>
    </section>

    <aside class="panel">
        <h2>Reply</h2>
        <div class="reply-links">
            <a class="btn btn-primary btn-block" href="tel:+<?= e($phoneDigits) ?>">Call customer</a>
            <a class="btn btn-ghost btn-block" href="https://wa.me/<?= e($phoneDigits) ?>?text=<?= $whatsAppText ?>" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a class="btn btn-ghost btn-block" href="mailto:<?= e($enquiry['email']) ?>?subject=<?= $mailSubject ?>">Send email</a>
        </div>

        <h2 class="mt">Status</h2>
        <form method="post" action="enquiries.php" class="form-stack">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="status">
            <input type="hidden" name="id" value="<?= $id ?>">
            <input type="hidden" name="return_to" value="enquiry.php?id=<?= $id ?>">
            <div class="segmented" role="radiogroup" aria-label="Status">
                <?php foreach (ENQUIRY_STATUSES as $status): ?>
                    <label>
                        <input type="radio" name="status" value="<?= e($status) ?>" <?= $enquiry['status'] === $status ? 'checked' : '' ?>>
                        <span><?= e($status) ?></span>
                    </label>
                <?php endforeach; ?>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Update status</button>
        </form>

        <form method="post" action="enquiries.php" class="danger-zone"
              data-confirm="Delete enquiry <?= e($reference) ?> from <?= e($enquiry['name']) ?>? This cannot be undone.">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="id" value="<?= $id ?>">
            <input type="hidden" name="return_to" value="enquiry.php?id=<?= $id ?>">
            <button type="submit" class="btn btn-danger btn-block">Delete enquiry</button>
        </form>
    </aside>
</div>
<?php require __DIR__ . '/partials/layout_bottom.php';

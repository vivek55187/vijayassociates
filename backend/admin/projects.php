<?php
/**
 * PROJECT MANAGEMENT — list of projects with edit and delete.
 * Projects saved here appear on the website's "Our Work" page.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_admin_page();

// DELETE (POST + CSRF + confirmation in the browser)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_is_valid()) {
        set_flash('error', 'Security token expired. Please try again.');
    } elseif (($_POST['action'] ?? '') === 'delete') {
        $id = (int) ($_POST['id'] ?? 0);
        $project = find_project($id);
        if ($project && delete_project($id)) {
            set_flash('success', '“' . $project['title'] . '” was deleted.');
        } else {
            set_flash('error', 'The project was not found.');
        }
    }
    header('Location: projects.php');
    exit;
}

$projects = list_projects();

$pageTitle = 'Projects';
$activeNav = 'projects';
$headerAction = '<a class="btn btn-primary" href="project-form.php">+ Add project</a>';
require __DIR__ . '/partials/layout_top.php';
?>
<p class="muted intro-note">Projects listed here are shown on the website’s <strong>Our Work</strong> page. Only real project information should be added.</p>

<?php if (!$projects): ?>
    <div class="panel empty-state">
        <p><strong>No projects yet.</strong></p>
        <p class="muted">The website shows an elegant “portfolio being curated” message until the first project is added.</p>
        <a class="btn btn-primary" href="project-form.php">Add the first project</a>
    </div>
<?php else: ?>
    <ul class="project-grid">
        <?php foreach ($projects as $project): ?>
            <li class="project-card">
                <div class="project-thumb">
                    <?php if ($project['image']): ?>
                        <img src="<?= e(project_image_url($project['image'])) ?>" alt="<?= e($project['title']) ?>" loading="lazy">
                    <?php else: ?>
                        <span class="muted">No image</span>
                    <?php endif; ?>
                </div>
                <div class="project-body">
                    <h2><?= e($project['title']) ?></h2>
                    <p class="muted"><?= e($project['location'] ?: 'Location not set') ?></p>
                    <?php if ($project['description']): ?>
                        <p class="project-desc"><?= e(mb_strimwidth($project['description'], 0, 140, '…')) ?></p>
                    <?php endif; ?>
                    <p class="tiny muted">Added <?= e(format_datetime($project['created_at'])) ?></p>
                </div>
                <div class="project-actions">
                    <a class="btn btn-small btn-ghost" href="project-form.php?id=<?= (int) $project['id'] ?>">Edit</a>
                    <form method="post" action="projects.php" class="inline-form"
                          data-confirm="Delete “<?= e($project['title']) ?>” and its image? This cannot be undone.">
                        <?= csrf_field() ?>
                        <input type="hidden" name="action" value="delete">
                        <input type="hidden" name="id" value="<?= (int) $project['id'] ?>">
                        <button type="submit" class="btn btn-small btn-danger">Delete</button>
                    </form>
                </div>
            </li>
        <?php endforeach; ?>
    </ul>
<?php endif; ?>
<?php require __DIR__ . '/partials/layout_bottom.php';

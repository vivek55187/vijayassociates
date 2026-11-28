<?php
/**
 * ADD / EDIT PROJECT
 *  project-form.php        → add a new project   (INSERT)
 *  project-form.php?id=3   → edit project 3      (UPDATE)
 * The form uses enctype="multipart/form-data" so it can upload an image.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_admin_page();

$id = (int) ($_GET['id'] ?? $_POST['id'] ?? 0);
$existing = $id > 0 ? find_project($id) : null;
if ($id > 0 && $existing === null) {
    set_flash('error', 'That project was not found.');
    header('Location: projects.php');
    exit;
}
$isEdit = $existing !== null;

$values = [
    'title'       => $existing['title'] ?? '',
    'location'    => $existing['location'] ?? '',
    'description' => $existing['description'] ?? '',
];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // When the upload is bigger than post_max_size, PHP empties $_POST — explain it clearly.
    if (empty($_POST) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        $errors['image'] = 'The upload was too large. Please choose an image under 5 MB.';
    } elseif (!csrf_is_valid()) {
        $errors['form'] = 'Security token expired. Please try again.';
    } else {
        [$project, $errors] = validate_project($_POST);
        $values = ['title' => $project['title'], 'location' => $project['location'] ?? '', 'description' => $project['description'] ?? ''];

        if (!$errors) {
            $upload = store_uploaded_image($_FILES['image'] ?? null);
            if (isset($upload['error'])) {
                $errors['image'] = $upload['error'];
            } else {
                if ($isEdit) {
                    $imageFile = $existing['image'];
                    if ($upload['file'] !== null) {
                        $imageFile = $upload['file'];
                    } elseif (($_POST['remove_image'] ?? '') === '1') {
                        $imageFile = null;
                    }
                    update_project($id, $project, $imageFile);
                    if ($existing['image'] && $existing['image'] !== $imageFile) {
                        delete_project_image($existing['image']);   // old file is no longer used
                    }
                    set_flash('success', '“' . $project['title'] . '” was updated.');
                } else {
                    create_project($project, $upload['file']);
                    set_flash('success', '“' . $project['title'] . '” was added.');
                }
                header('Location: projects.php');
                exit;
            }
        }
    }
}

$pageTitle = $isEdit ? 'Edit project' : 'Add project';
$activeNav = 'projects';
$headerAction = '<a class="btn btn-ghost btn-small" href="projects.php">← All projects</a>';
require __DIR__ . '/partials/layout_top.php';
?>
<section class="panel form-panel">
    <?php if (isset($errors['form'])): ?>
        <div class="alert alert-error" role="alert"><?= e($errors['form']) ?></div>
    <?php endif; ?>

    <form method="post" action="project-form.php<?= $isEdit ? '?id=' . $id : '' ?>" enctype="multipart/form-data" class="form-stack" novalidate>
        <?= csrf_field() ?>
        <?php if ($isEdit): ?><input type="hidden" name="id" value="<?= $id ?>"><?php endif; ?>
        <input type="hidden" name="MAX_FILE_SIZE" value="<?= UPLOAD_MAX_BYTES ?>">

        <label class="field <?= isset($errors['title']) ? 'has-error' : '' ?>">
            <span>Project title *</span>
            <input type="text" name="title" value="<?= e($values['title']) ?>" maxlength="200" required>
            <?php if (isset($errors['title'])): ?><small class="error-text"><?= e($errors['title']) ?></small><?php endif; ?>
        </label>

        <label class="field <?= isset($errors['location']) ? 'has-error' : '' ?>">
            <span>Location</span>
            <input type="text" name="location" value="<?= e($values['location']) ?>" maxlength="150" placeholder="e.g. Gorakhpur, Uttar Pradesh">
            <?php if (isset($errors['location'])): ?><small class="error-text"><?= e($errors['location']) ?></small><?php endif; ?>
        </label>

        <label class="field <?= isset($errors['description']) ? 'has-error' : '' ?>">
            <span>Description</span>
            <textarea name="description" rows="6" maxlength="5000"><?= e($values['description']) ?></textarea>
            <?php if (isset($errors['description'])): ?><small class="error-text"><?= e($errors['description']) ?></small><?php endif; ?>
        </label>

        <div class="field <?= isset($errors['image']) ? 'has-error' : '' ?>">
            <span>Project image</span>
            <div class="upload-row">
                <div class="upload-preview" data-preview>
                    <?php if ($isEdit && $existing['image']): ?>
                        <img src="<?= e(project_image_url($existing['image'])) ?>" alt="Current image">
                    <?php else: ?>
                        <span class="muted">No image</span>
                    <?php endif; ?>
                </div>
                <div>
                    <input type="file" name="image" accept="image/jpeg,image/png,image/webp" data-preview-input>
                    <small class="hint">JPG, PNG or WebP · maximum 5 MB<?= $isEdit ? ' · leave empty to keep the current image' : '' ?></small>
                    <?php if ($isEdit && $existing['image']): ?>
                        <label class="check"><input type="checkbox" name="remove_image" value="1"> Remove the current image</label>
                    <?php endif; ?>
                </div>
            </div>
            <?php if (isset($errors['image'])): ?><small class="error-text"><?= e($errors['image']) ?></small><?php endif; ?>
        </div>

        <div class="form-actions">
            <button type="submit" class="btn btn-primary"><?= $isEdit ? 'Save changes' : 'Add project' ?></button>
            <a class="btn btn-ghost" href="projects.php">Cancel</a>
        </div>
    </form>
</section>
<?php require __DIR__ . '/partials/layout_bottom.php';

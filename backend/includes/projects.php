<?php
/**
 * ------------------------------------------------------------------
 *  PROJECTS — database operations and safe image uploads
 * ------------------------------------------------------------------
 */

/** READ — all projects, newest first. */
function list_projects(): array
{
    return db()->query('SELECT * FROM projects ORDER BY created_at DESC, id DESC')->fetchAll();
}

function count_projects(): int
{
    return (int) db()->query('SELECT COUNT(*) FROM projects')->fetchColumn();
}

/** READ — one project by ID, or null. */
function find_project(int $id): ?array
{
    $statement = db()->prepare('SELECT * FROM projects WHERE id = :id');
    $statement->execute([':id' => $id]);
    $row = $statement->fetch();
    return $row ?: null;
}

/**
 * Validates the text fields of the project form.
 * Returns [$cleanData, $errors].
 */
function validate_project(array $input): array
{
    $title       = clean_text($input['title'] ?? '');
    $location    = clean_text($input['location'] ?? '');
    $description = clean_text($input['description'] ?? '', true);

    $errors = [];
    if ($title === '') {
        $errors['title'] = 'Please enter the project title.';
    } elseif (text_length($title) > 200) {
        $errors['title'] = 'The title must be 200 characters or fewer.';
    }
    if (text_length($location) > 150) {
        $errors['location'] = 'The location must be 150 characters or fewer.';
    }
    if (text_length($description) > 5000) {
        $errors['description'] = 'The description must be 5,000 characters or fewer.';
    }

    return [[
        'title'       => $title,
        'location'    => $location !== '' ? $location : null,
        'description' => $description !== '' ? $description : null,
    ], $errors];
}

/** CREATE — returns the new project's ID. */
function create_project(array $project, ?string $imageFile): int
{
    $statement = db()->prepare(
        'INSERT INTO projects (title, location, description, image)
         VALUES (:title, :location, :description, :image)'
    );
    $statement->execute([
        ':title'       => $project['title'],
        ':location'    => $project['location'],
        ':description' => $project['description'],
        ':image'       => $imageFile,
    ]);
    return (int) db()->lastInsertId();
}

/** UPDATE — saves new text (and optionally a new image file name). */
function update_project(int $id, array $project, ?string $imageFile): void
{
    $statement = db()->prepare(
        'UPDATE projects
         SET title = :title, location = :location, description = :description, image = :image
         WHERE id = :id'
    );
    $statement->execute([
        ':title'       => $project['title'],
        ':location'    => $project['location'],
        ':description' => $project['description'],
        ':image'       => $imageFile,
        ':id'          => $id,
    ]);
}

/** DELETE — removes the project row and its image file. */
function delete_project(int $id): bool
{
    $project = find_project($id);
    if ($project === null) {
        return false;
    }
    $statement = db()->prepare('DELETE FROM projects WHERE id = :id');
    $statement->execute([':id' => $id]);
    delete_project_image($project['image']);
    return true;
}

/* ------------------------------------------------------------------
 *  IMAGE UPLOADS
 *  An uploaded file is NEVER trusted. We check:
 *   1. that PHP received it without errors,
 *   2. its size (max 5 MB),
 *   3. its real content type using finfo (not the file name!),
 *   4. that it really is an image (getimagesize),
 *  and then save it under a new random name with a safe extension,
 *  so a file like "shell.php.jpg" can never run as PHP.
 * ------------------------------------------------------------------ */

/**
 * Validates and stores an uploaded image.
 * Returns ['file' => 'abc123.jpg'] on success or ['error' => 'message'].
 * Returns ['file' => null] when no file was chosen.
 */
function store_uploaded_image(?array $upload): array
{
    if ($upload === null || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return ['file' => null];
    }

    $uploadErrors = [
        UPLOAD_ERR_INI_SIZE   => 'The image is larger than the server allows.',
        UPLOAD_ERR_FORM_SIZE  => 'The image is too large.',
        UPLOAD_ERR_PARTIAL    => 'The image was only partly uploaded. Please try again.',
        UPLOAD_ERR_NO_TMP_DIR => 'The server has no temporary folder for uploads.',
        UPLOAD_ERR_CANT_WRITE => 'The server could not save the image.',
        UPLOAD_ERR_EXTENSION  => 'The upload was stopped by the server.',
    ];
    if ($upload['error'] !== UPLOAD_ERR_OK) {
        return ['error' => $uploadErrors[$upload['error']] ?? 'The image could not be uploaded.'];
    }

    // Must be a genuine HTTP upload (not a path to another file on the server).
    if (!is_uploaded_file($upload['tmp_name'])) {
        return ['error' => 'Invalid upload.'];
    }

    if ($upload['size'] <= 0 || $upload['size'] > UPLOAD_MAX_BYTES) {
        return ['error' => 'Please choose an image smaller than ' . (UPLOAD_MAX_BYTES / 1024 / 1024) . ' MB.'];
    }

    // The name the visitor gave the file must have an image extension…
    $originalExtension = strtolower(pathinfo($upload['name'] ?? '', PATHINFO_EXTENSION));
    if (!in_array($originalExtension, ['jpg', 'jpeg', 'png', 'webp'], true)) {
        return ['error' => 'Only JPG, JPEG, PNG and WebP images are allowed.'];
    }

    // …and the CONTENT must really be one of the allowed image types.
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->file($upload['tmp_name']);
    if (!isset(ALLOWED_IMAGE_TYPES[$mimeType])) {
        return ['error' => 'This file is not a valid JPG, PNG or WebP image.'];
    }

    $imageInfo = @getimagesize($upload['tmp_name']);
    if ($imageInfo === false || $imageInfo[0] < 1 || $imageInfo[1] < 1 || $imageInfo[0] > 10000 || $imageInfo[1] > 10000) {
        return ['error' => 'The image could not be read. Please choose another file.'];
    }

    if (!is_dir(UPLOAD_DIR) && !mkdir(UPLOAD_DIR, 0755, true)) {
        return ['error' => 'The upload folder is missing.'];
    }

    // New random file name: 32 hex characters + the extension matching the real type.
    $fileName = bin2hex(random_bytes(16)) . '.' . ALLOWED_IMAGE_TYPES[$mimeType];
    $destination = UPLOAD_DIR . '/' . $fileName;

    if (!move_uploaded_file($upload['tmp_name'], $destination)) {
        return ['error' => 'The image could not be saved.'];
    }
    @chmod($destination, 0644);

    return ['file' => $fileName];
}

/** Deletes an image file from the upload folder (only plain file names are accepted). */
function delete_project_image(?string $fileName): void
{
    if (!$fileName || !preg_match('/^[a-f0-9]{32}\.(jpg|png|webp)$/', $fileName)) {
        return;
    }
    $path = UPLOAD_DIR . '/' . $fileName;
    if (is_file($path)) {
        @unlink($path);
    }
}

/** Public web address of a project image, or null. */
function project_image_url(?string $fileName): ?string
{
    if (!$fileName) {
        return null;
    }
    return backend_base_url() . UPLOAD_URL_PATH . '/' . rawurlencode($fileName);
}

/** Shapes a database row for JSON output. */
function project_to_array(array $row): array
{
    return [
        'id'          => (int) $row['id'],
        'title'       => $row['title'],
        'location'    => $row['location'],
        'description' => $row['description'],
        'image_url'   => project_image_url($row['image']),
        'created_at'  => $row['created_at'],
    ];
}

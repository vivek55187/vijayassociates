<?php
/**
 * ------------------------------------------------------------------
 *  ENQUIRIES — validation and database operations (CRUD)
 * ------------------------------------------------------------------
 *  These functions are shared by the public API (submit-enquiry.php),
 *  the admin JSON API and the admin pages, so each rule is written
 *  only once.
 * ------------------------------------------------------------------
 */

/**
 * Converts an Indian mobile number to the format +91XXXXXXXXXX.
 * Accepts "7052563221", "07052563221", "+91 70525 63221", "91-7052563221"…
 * Returns null when the number is not a valid Indian mobile number.
 */
function normalize_indian_phone(string $phone): ?string
{
    // Only digits, spaces, dashes, brackets and a leading + are allowed.
    if (!preg_match('/^\+?[\d\s\-()]+$/', $phone)) {
        return null;
    }
    $digits = preg_replace('/\D/', '', $phone);

    if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
        $digits = substr($digits, 2);          // remove country code 91
    } elseif (strlen($digits) === 11 && str_starts_with($digits, '0')) {
        $digits = substr($digits, 1);          // remove leading 0
    }

    // Indian mobile numbers have 10 digits and start with 6, 7, 8 or 9.
    if (!preg_match('/^[6-9]\d{9}$/', $digits)) {
        return null;
    }
    return '+91' . $digits;
}

/**
 * Validates the enquiry form.
 * Returns [$cleanData, $errors]. $errors is empty when everything is valid.
 */
function validate_enquiry(array $input): array
{
    $name    = clean_text($input['name'] ?? '');
    $email   = strtolower(clean_text($input['email'] ?? ''));
    $phone   = clean_text($input['phone'] ?? '');
    $service = clean_text($input['service_type'] ?? '');
    $message = clean_text($input['message'] ?? '', true);
    $source  = clean_text($input['source'] ?? 'Website');

    $errors = [];

    // Full name
    if ($name === '') {
        $errors['name'] = 'Please enter your full name.';
    } elseif (text_length($name) < 2 || text_length($name) > 100) {
        $errors['name'] = 'Your name should be between 2 and 100 characters.';
    } elseif (!preg_match("/^[\p{L}\p{M}][\p{L}\p{M} .'\-]*$/u", $name)) {
        $errors['name'] = 'Please use letters, spaces, dots, hyphens or apostrophes only.';
    }

    // Email
    if ($email === '') {
        $errors['email'] = 'Please enter your email address.';
    } elseif (text_length($email) > 150 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    // Phone (Indian mobile number)
    $normalizedPhone = null;
    if ($phone === '') {
        $errors['phone'] = 'Please enter your contact number.';
    } elseif (text_length($phone) > 20 || ($normalizedPhone = normalize_indian_phone($phone)) === null) {
        $errors['phone'] = 'Please enter a valid 10-digit Indian mobile number.';
    }

    // Service type — must be one of the allowed options
    if ($service === '') {
        $errors['service_type'] = 'Please select the type of service.';
    } elseif (!in_array($service, SERVICE_TYPES, true)) {
        $errors['service_type'] = 'Please select a valid service from the list.';
    }

    // Message
    if ($message === '') {
        $errors['message'] = 'Please describe your requirement.';
    } elseif (text_length($message) < 10) {
        $errors['message'] = 'Please add a few more details (at least 10 characters).';
    } elseif (text_length($message) > 2000) {
        $errors['message'] = 'Please keep your message under 2,000 characters.';
    }

    $clean = [
        'name'         => $name,
        'email'        => $email,
        'phone'        => $normalizedPhone ?? $phone,
        'service_type' => $service,
        'message'      => $message,
        'source_page'  => mb_substr($source !== '' ? $source : 'Website', 0, 100),
    ];

    return [$clean, $errors];
}

/** True when the same person sent the same message a short time ago. */
function is_duplicate_enquiry(array $enquiry): bool
{
    $statement = db()->prepare(
        'SELECT COUNT(*) FROM enquiries
         WHERE email = :email AND phone = :phone AND message = :message
           AND created_at > (NOW() - INTERVAL :seconds SECOND)'
    );
    $statement->execute([
        ':email'   => $enquiry['email'],
        ':phone'   => $enquiry['phone'],
        ':message' => $enquiry['message'],
        ':seconds' => DUPLICATE_WINDOW_SECONDS,
    ]);
    return (int) $statement->fetchColumn() > 0;
}

/** CREATE — saves a new enquiry and returns its ID. Status starts as "New". */
function create_enquiry(array $enquiry): int
{
    $sql = 'INSERT INTO enquiries (name, email, phone, service_type, message, source_page, status)
            VALUES (:name, :email, :phone, :service_type, :message, :source_page, :status)';

    $statement = db()->prepare($sql);
    $statement->execute([
        ':name'         => $enquiry['name'],
        ':email'        => $enquiry['email'],
        ':phone'        => $enquiry['phone'],
        ':service_type' => $enquiry['service_type'],
        ':message'      => $enquiry['message'],
        ':source_page'  => $enquiry['source_page'],
        ':status'       => 'New',
    ]);

    return (int) db()->lastInsertId();
}

/** READ — one enquiry by ID, or null. */
function find_enquiry(int $id): ?array
{
    $statement = db()->prepare('SELECT * FROM enquiries WHERE id = :id');
    $statement->execute([':id' => $id]);
    $row = $statement->fetch();
    return $row ?: null;
}

/**
 * READ — enquiries matching the filters, one page at a time.
 * Filters: q (name/email search), service, status.
 * Returns ['rows' => [...], 'total' => number, 'page' => n, 'pages' => n].
 */
function search_enquiries(array $filters, int $page = 1, int $perPage = ADMIN_PAGE_SIZE): array
{
    $where = [];
    $params = [];

    $search = clean_text($filters['q'] ?? '');
    if ($search !== '') {
        // Escape % and _ so they are searched literally.
        $like = '%' . addcslashes($search, '%_\\') . '%';
        $where[] = '(name LIKE :search_name OR email LIKE :search_email)';
        $params[':search_name'] = $like;
        $params[':search_email'] = $like;
    }

    $service = clean_text($filters['service'] ?? '');
    if ($service !== '' && in_array($service, SERVICE_TYPES, true)) {
        $where[] = 'service_type = :service';
        $params[':service'] = $service;
    }

    $status = clean_text($filters['status'] ?? '');
    if ($status !== '' && in_array($status, ENQUIRY_STATUSES, true)) {
        $where[] = 'status = :status';
        $params[':status'] = $status;
    }

    $whereSql = $where ? 'WHERE ' . implode(' AND ', $where) : '';

    // 1. How many rows match? (needed for pagination)
    $countStatement = db()->prepare("SELECT COUNT(*) FROM enquiries $whereSql");
    $countStatement->execute($params);
    $total = (int) $countStatement->fetchColumn();

    $pages = max(1, (int) ceil($total / $perPage));
    $page = min(max(1, $page), $pages);
    $offset = ($page - 1) * $perPage;

    // 2. Fetch only the rows for this page (newest first).
    $statement = db()->prepare(
        "SELECT * FROM enquiries $whereSql ORDER BY created_at DESC, id DESC LIMIT :limit OFFSET :offset"
    );
    foreach ($params as $key => $value) {
        $statement->bindValue($key, $value);
    }
    $statement->bindValue(':limit', $perPage, PDO::PARAM_INT);
    $statement->bindValue(':offset', $offset, PDO::PARAM_INT);
    $statement->execute();

    return ['rows' => $statement->fetchAll(), 'total' => $total, 'page' => $page, 'pages' => $pages];
}

/** UPDATE — changes the status (New / Contacted / Resolved). */
function update_enquiry_status(int $id, string $status): bool
{
    if (!in_array($status, ENQUIRY_STATUSES, true)) {
        return false;
    }
    $statement = db()->prepare('UPDATE enquiries SET status = :status WHERE id = :id');
    $statement->execute([':status' => $status, ':id' => $id]);
    return find_enquiry($id) !== null;
}

/** DELETE — removes an enquiry. Returns true if a row was deleted. */
function delete_enquiry(int $id): bool
{
    $statement = db()->prepare('DELETE FROM enquiries WHERE id = :id');
    $statement->execute([':id' => $id]);
    return $statement->rowCount() > 0;
}

/** Numbers for the dashboard cards (real values from the database). */
function enquiry_statistics(): array
{
    $row = db()->query(
        "SELECT COUNT(*) AS total,
                SUM(status = 'New') AS new_count,
                SUM(status = 'Contacted') AS contacted_count,
                SUM(status = 'Resolved') AS resolved_count
         FROM enquiries"
    )->fetch();

    return [
        'total'     => (int) $row['total'],
        'new'       => (int) $row['new_count'],
        'contacted' => (int) $row['contacted_count'],
        'resolved'  => (int) $row['resolved_count'],
    ];
}

/** Enquiry count per service type, for the dashboard. */
function enquiries_by_service(): array
{
    $rows = db()->query(
        'SELECT COALESCE(service_type, "Not specified") AS service, COUNT(*) AS total
         FROM enquiries GROUP BY service ORDER BY total DESC'
    )->fetchAll();
    return $rows;
}

/** Shapes a database row for JSON output. */
function enquiry_to_array(array $row): array
{
    return [
        'id'           => (int) $row['id'],
        'reference'    => enquiry_reference((int) $row['id']),
        'name'         => $row['name'],
        'email'        => $row['email'],
        'phone'        => $row['phone'],
        'service_type' => $row['service_type'],
        'message'      => $row['message'],
        'source_page'  => $row['source_page'] ?? null,
        'status'       => $row['status'],
        'created_at'   => $row['created_at'],
    ];
}

/** Human-friendly reference number, e.g. VA-000012 */
function enquiry_reference(int $id): string
{
    return 'VA-' . str_pad((string) $id, 6, '0', STR_PAD_LEFT);
}

# Vijay Associates — PHP + MySQL Integration Guide

This guide explains how the PHP backend of the Vijay Associates website works. It is written for beginners, and every file and example in it comes from this project.

---

## Contents

1. [Project introduction](#1-project-introduction)
2. [The React frontend](#2-the-react-frontend)
3. [Why PHP is a separate backend](#3-why-php-is-a-separate-backend)
4. [How React talks to PHP with fetch()](#4-how-react-talks-to-php-with-fetch)
5. [How PHP talks to MySQL](#5-how-php-talks-to-mysql)
6. [What PDO is and why we use it](#6-what-pdo-is-and-why-we-use-it)
7. [The database and its tables](#7-the-database-and-its-tables)
8. [Every important PHP file explained](#8-every-important-php-file-explained)
9. [How the contact form works, step by step](#9-how-the-contact-form-works-step-by-step)
10. [How POST requests work](#10-how-post-requests-work)
11. [PHP form validation](#11-php-form-validation)
12. [INSERT, SELECT, UPDATE and DELETE](#12-insert-select-update-and-delete)
13. [Admin authentication](#13-admin-authentication)
14. [PHP sessions](#14-php-sessions)
15. [password_hash() and password_verify()](#15-password_hash-and-password_verify)
16. [How project image uploads work](#16-how-project-image-uploads-work)
17. [API endpoints](#17-api-endpoints)
18. [Installing locally with XAMPP](#18-installing-locally-with-xampp)
19. [Running the React frontend](#19-running-the-react-frontend)
20. [Testing the complete system](#20-testing-the-complete-system)
21. [Local vs production deployment](#21-local-vs-production-deployment)
22. [Security measures](#22-security-measures)
23. [Common errors and solutions](#23-common-errors-and-solutions)
24. [Important PHP concepts used](#24-important-php-concepts-used)
25. [Viva questions and answers](#25-viva-questions-and-answers)

---

## 1. Project introduction

**Vijay Associates** is a real estate consultancy based in Gorakhpur, Uttar Pradesh, and established in 2005. It helps people buy, sell and rent property and gives property advice in several Indian cities.

The project has three parts:

| Part | Technology | What it does |
| --- | --- | --- |
| **Public website** | React + Vite + TypeScript | The design, animations and pages that visitors see |
| **Backend (API)** | Core PHP 8 + PDO | Receives enquiries, checks the data, stores it and returns JSON |
| **Database** | MySQL / MariaDB (XAMPP) | Stores enquiries, projects and admin accounts permanently |
| **Admin panel** | Core PHP pages + sessions | Lets the owner log in and manage enquiries and projects |

**Business contact details used on the site:**

| | |
| --- | --- |
| Email | vijayassociates55187@gmail.com |
| Phone / WhatsApp | +91 70525 63221 |

---

## 2. The React frontend

The public website is a **single-page application (SPA)** built with React. Its main folders are:

```
src/
  config/site.ts        ← business details (email, phone, WhatsApp) + PHP API address
  lib/api.ts            ← all fetch() calls to PHP live here
  lib/contact.ts        ← builds tel:, mailto: and wa.me links
  components/forms/EnquiryForm.tsx  ← the contact form
  pages/                ← Home, About, Work, Project (Gorakhpur), Contact, Brand
```

The site uses GSAP, Framer Motion and Lenis for animation and smooth scrolling. The PHP work did **not** change the design. Only the form, the contact details and the projects section on "Our Work" were connected to PHP.

---

## 3. Why PHP is a separate backend

React runs **in the visitor's browser**. A browser must never connect to a database directly, because that would expose the database password to everyone. So we need a program **on a server** that:

1. receives data from the browser,
2. checks it,
3. talks to MySQL safely,
4. sends back an answer.

That program is our PHP backend. The two parts are separate:

```
 Visitor's browser                       Server (XAMPP / PHP hosting)
┌──────────────────────┐   HTTP + JSON  ┌──────────────────────────┐    SQL    ┌─────────┐
│  React website       │ ─────────────► │  PHP API (backend/api)   │ ────────► │  MySQL  │
│  (Vite / Vercel)     │ ◄───────────── │  validates, saves, replies│ ◄──────── │         │
└──────────────────────┘                └──────────────────────────┘           └─────────┘
                                        ┌──────────────────────────┐
              Admin (owner) ──────────► │  PHP admin panel         │
                                        │  (backend/admin)         │
                                        └──────────────────────────┘
```

Keeping them separate has two benefits:

- the React design stays exactly as it was, and
- the backend can be hosted anywhere that runs PHP.

This style is called a **REST API**.

---

## 4. How React talks to PHP with fetch()

`fetch()` is the browser's built-in way to send HTTP requests. All the requests are in `src/lib/api.ts`. This is how an enquiry is sent:

```ts
// src/lib/api.ts (simplified)
const response = await fetch(`${API_BASE_URL}/api/submit-enquiry.php`, {
  method: 'POST',                                   // we are SENDING data
  headers: { 'Content-Type': 'application/json' },  // the data is JSON
  body: JSON.stringify(payload),                    // object → JSON text
})
const body = await response.json()                  // JSON text → object
if (response.ok && body.success) { /* show success */ }
```

`API_BASE_URL` comes from `src/config/site.ts`:

- **Locally**, it is `http://localhost/vijay-api` by default.
- **In production**, it is whatever you set in the `VITE_API_BASE_URL` environment variable.

PHP always answers with JSON in the same shape:

```json
{ "success": true, "message": "Thank you, Rahul. Your enquiry has been received…", "reference": "VA-000012" }
```

---

## 5. How PHP talks to MySQL

The file `backend/config/database.php` opens the connection:

```php
$pdo = new PDO(
    'mysql:host=localhost;port=3306;dbname=vijay_associates;charset=utf8mb4',
    'root',   // DB_USER
    '',       // DB_PASS (empty on XAMPP)
    [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // errors become exceptions
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // rows as ['column' => value]
        PDO::ATTR_EMULATE_PREPARES   => false,                  // real prepared statements
    ]
);
```

Any file can then call `db()` to get this connection. The connection is created only once per request.

The real database values are **not** written in this file. They are read from `backend/.env` through `backend/config/config.php`, and if that file doesn't exist, XAMPP defaults are used.

---

## 6. What PDO is and why we use it

**PDO (PHP Data Objects)** is PHP's built-in database layer. We use it for these reasons:

- **Prepared statements.** The SQL command and the user's data travel **separately**, so data can never change the command. This is what prevents **SQL injection**.
- **Exceptions.** Errors can be caught with `try { } catch (PDOException $e) { }` and logged, instead of being shown to visitors.
- **Portability.** The same code works with MySQL, MariaDB, PostgreSQL and other databases.

**Unsafe (never do this):**

```php
$sql = "SELECT * FROM admins WHERE email = '$email'";   // attacker can inject SQL
```

**Safe (what this project does):**

```php
$statement = db()->prepare('SELECT * FROM admins WHERE email = :email');
$statement->execute([':email' => $email]);
```

During testing we submitted an enquiry whose message was `Robert'); DROP TABLE enquiries;--`. It was stored as harmless text and every table stayed intact.

---

## 7. The database and its tables

**Database:** `vijay_associates` (character set `utf8mb4`, so Hindi text and emoji are supported).

### `enquiries` — messages from the contact form

| Column | Type | Meaning |
| --- | --- | --- |
| id | INT, auto increment | Unique number. Shown to the customer as a reference, e.g. `VA-000012` |
| name | VARCHAR(100) | Full name |
| email | VARCHAR(150) | Email address (stored in lower case) |
| phone | VARCHAR(20) | Stored as `+91XXXXXXXXXX` |
| **service_type** | VARCHAR(50) | Buy / Sell / Rent a Property, Property Consultancy, General Property Enquiry |
| message | TEXT | Description written by the customer |
| **source_page** | VARCHAR(100) | Page the enquiry came from, e.g. "Contact" |
| status | ENUM('New','Contacted','Resolved') | Defaults to **New** |
| created_at | TIMESTAMP | When it was submitted |
| **updated_at** | TIMESTAMP | Updated automatically when the status changes |

### `projects` — shown on the "Our Work" page

| Column | Type | Meaning |
| --- | --- | --- |
| id | INT | Unique number |
| title | VARCHAR(200) | Project title (required) |
| location | VARCHAR(150) | e.g. "Gorakhpur, Uttar Pradesh" |
| description | TEXT | Details |
| image | VARCHAR(255) | File name inside `backend/uploads/projects/` |
| created_at / **updated_at** | TIMESTAMP | Dates |

### `admins` — admin panel accounts

| Column | Type | Meaning |
| --- | --- | --- |
| id | INT | Unique number |
| username | VARCHAR(100), **unique** | Login name |
| email | VARCHAR(150), unique | Login email |
| password | VARCHAR(255) | A **password_hash()** value, never the real password |
| **last_login_at** | DATETIME | Time of the last successful login |
| created_at | TIMESTAMP | When the account was created |

### `rate_limits` — new table for spam and brute-force protection

| Column | Meaning |
| --- | --- |
| action | `enquiry` or `admin_login` |
| ip_hash | SHA-256 hash of the visitor's IP address (the real IP is never stored) |
| created_at | Time of the attempt |

### How the existing database was updated safely

The original tables were **not** recreated, and no records were deleted. `backend/database/migrate.php` checks `information_schema` before each change, so it is safe to run again:

```php
if (!column_exists($pdo, 'enquiries', 'service_type')) {
    $pdo->exec('ALTER TABLE enquiries ADD COLUMN service_type VARCHAR(50) NULL AFTER phone');
}
```

Before the migration, a backup was saved in `backend/database/backups/`. The script printed `Enquiries before: 1, after: 1 (unchanged ✓)`.

| File | Use it when… |
| --- | --- |
| `backend/database/migrate.php` | the database already exists (run with PHP from the command line) |
| `backend/database/migrations/001_php_integration.sql` | you prefer to paste the same changes into phpMyAdmin |
| `backend/database/vijay_associates.sql` | you are installing on a new computer with no database yet |

---

## 8. Every important PHP file explained

```
backend/
├── .htaccess                 Blocks .env, .sql, .log files and folder listings
├── .env.example              Template for private settings (copy to .env)
├── config/
│   ├── config.php            ALL settings: database, CORS, SMTP, limits, service list
│   └── database.php          PDO connection → db()
├── includes/                 Reusable functions (blocked from the browser)
│   ├── bootstrap.php         Loads every include file in the right order
│   ├── helpers.php           send_json(), read_json_body(), clean_text(), e(), formatting
│   ├── cors.php              apply_cors(): which websites may call the API
│   ├── session.php           Secure sessions, login state, CSRF tokens, flash messages
│   ├── rate_limit.php        Counts recent attempts per (hashed) IP
│   ├── enquiries.php         Validation + INSERT / SELECT / UPDATE / DELETE for enquiries
│   ├── projects.php          Project CRUD + safe image upload
│   ├── admin_auth.php        Login with password_verify(), create admin with password_hash()
│   └── mailer.php            Optional SMTP e-mail notification (no library needed)
├── api/                      JSON endpoints used by React and the admin
│   ├── submit-enquiry.php    POST: saves a contact-form enquiry
│   ├── get-projects.php      GET: lists projects for the "Our Work" page
│   └── admin/                login, logout, check-session, get/update/delete enquiries,
│                             add/update/delete projects (all need a session + CSRF token)
├── admin/                    The admin panel website
│   ├── index.php             Sends you to dashboard, login or setup
│   ├── setup.php             ONE-TIME creation of the first admin (then disabled)
│   ├── login.php / logout.php
│   ├── dashboard.php         Real statistics from the database
│   ├── enquiries.php         List, search, filter, paginate, change status, delete
│   ├── enquiry.php           Full enquiry details + call / WhatsApp / email the customer
│   ├── projects.php          Project list + delete
│   ├── project-form.php      Add / edit a project with image upload
│   ├── partials/             Shared layout (header, sidebar, footer)
│   └── assets/               admin.css, admin.js, VA monogram
├── uploads/projects/         Uploaded images (PHP execution is switched OFF here)
├── database/                 migrate.php, SQL files, backups
└── dev/                      Your first test files (test.php, db-test.php) — local only
```

### Why some folders return "403 Forbidden"

`config/`, `includes/`, `database/` and `admin/partials/` each contain a `.htaccess` file with:

```apache
Require all denied
```

Their PHP files are only meant to be **included** by other PHP files, never opened directly. So `http://localhost/vijay-api/config/config.php` answers **403**. We tested this.

---

## 9. How the contact form works, step by step

```
Visitor fills the form ─► React checks fields ─► fetch() POST JSON ─► submit-enquiry.php
                                                                         │
     ┌───────────────────────────────────────────────────────────────────┘
     ▼
 1. apply_cors()      – is this website allowed to call us?
 2. require_method()  – only POST is accepted (GET → 405)
 3. rate limit        – more than 5 enquiries in 10 min from this visitor? → 429
 4. read_json_body()  – turn the JSON text into a PHP array (bad JSON → 400)
 5. honeypot check    – a hidden "website" field filled in = a spam bot → 400
 6. validate_enquiry()– check every field again on the server (errors → 422)
 7. duplicate check   – same email + phone + message in the last 15 min → 409
 8. create_enquiry()  – INSERT … with a prepared statement, status = 'New'
 9. notify_new_enquiry() – optional email (never blocks saving)
10. send_json(201, …) – { success: true, message, reference: "VA-000012" }
     │
     ▼
React shows "Enquiry received", shows the reference, and only then clears the form.
```

How React handles each answer from PHP:

| PHP status | What the visitor sees |
| --- | --- |
| 201 | A green "Enquiry received" card with the reference number. The form is cleared. |
| 422 | The PHP error message appears next to each wrong field, and focus moves to the first one |
| 409 | "Already received" (for example, after a double click) |
| 429 / 500 / network error | A red "Not sent" card with **Call** and **WhatsApp** buttons. The typed values are kept. |

While the request is running, the button shows a spinner and says **Sending…**, and the whole form is disabled. This prevents double submission.

The **Type of service** dropdown has exactly these options. PHP rejects anything else:
Buy a Property · Sell a Property · Rent a Property · Property Consultancy · General Property Enquiry.

---

## 10. How POST requests work

HTTP has several **methods**:

| Method | Meaning | Used in this project for |
| --- | --- | --- |
| GET | "Give me data." The data goes in the URL, e.g. `?status=New` | Listing projects, searching and filtering enquiries |
| POST | "Here is data to process." The data goes in the request **body** | Submitting enquiries, logging in, updating and deleting |
| OPTIONS | The browser asks permission first (CORS "preflight") | Sent automatically before a cross-site POST |

How PHP reads the data depends on how it was sent:

- **HTML forms** (the admin panel) send `application/x-www-form-urlencoded` or `multipart/form-data`. PHP puts the fields in `$_POST` and uploaded files in `$_FILES`.
- **fetch() with JSON** (React) sends `application/json`. That data is **not** placed in `$_POST`, so we read the raw body ourselves:

```php
$data = json_decode(file_get_contents('php://input'), true);
```

Data-changing actions use POST, never GET, because:

- GET URLs are stored in browser history and server logs,
- a link or image tag could trigger a GET by accident, and
- browsers may repeat GET requests freely.

---

## 11. PHP form validation

Validation happens **twice**:

1. **In React**, for instant feedback.
2. **In PHP**, for real security. Browser checks can be skipped by anyone, so PHP never trusts them.

From `includes/enquiries.php`:

```php
$name  = clean_text($input['name'] ?? '');        // remove control characters + trim
$email = strtolower(clean_text($input['email'] ?? ''));

if ($name === '') {
    $errors['name'] = 'Please enter your full name.';
} elseif (text_length($name) < 2 || text_length($name) > 100) {
    $errors['name'] = 'Your name should be between 2 and 100 characters.';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}

if (!in_array($service, SERVICE_TYPES, true)) {   // whitelist check
    $errors['service_type'] = 'Please select a valid service from the list.';
}
```

**Indian phone validation** (`normalize_indian_phone()`):

- It accepts `7052563221`, `07052563221`, `+91 70525 63221` and `91-7052563221`.
- It removes the `+91`, `91` or `0` prefix.
- It requires **10 digits starting with 6, 7, 8 or 9**.
- It stores the result as `+917052563221`.

**Length limits:** name 100 characters, email 150, phone 20, message 10–2,000. The HTML inputs also use `maxlength`.

**Output escaping:** whenever the admin panel prints data, it uses `e()`, which is `htmlspecialchars()`. A name like `<script>` is shown as plain text and never runs. This prevents **XSS**.

---

## 12. INSERT, SELECT, UPDATE and DELETE

These four operations are called **CRUD** (Create, Read, Update, Delete).

**CREATE — `create_enquiry()`**

```php
$statement = db()->prepare(
  'INSERT INTO enquiries (name, email, phone, service_type, message, source_page, status)
   VALUES (:name, :email, :phone, :service_type, :message, :source_page, :status)');
$statement->execute([':name' => $enquiry['name'], /* … */ ':status' => 'New']);
$newId = db()->lastInsertId();
```

**READ — `search_enquiries()`**: search, filter and paginate

```php
$where[] = '(name LIKE :search_name OR email LIKE :search_email)';
$where[] = 'service_type = :service';
$where[] = 'status = :status';
// 1) count the matching rows, 2) fetch one page:
SELECT * FROM enquiries WHERE … ORDER BY created_at DESC LIMIT :limit OFFSET :offset
```

With 10 rows per page, page 3 uses `OFFSET 20`.

**UPDATE — `update_enquiry_status()`**

```php
UPDATE enquiries SET status = :status WHERE id = :id
```

The new status is checked against `['New','Contacted','Resolved']` first.

**DELETE — `delete_enquiry()` and `delete_project()`**

```php
DELETE FROM enquiries WHERE id = :id
```

The admin must confirm in a dialog before anything is deleted. When a project is deleted, its image file is removed too.

The **dashboard** uses aggregate SQL to show real numbers:

```sql
SELECT COUNT(*) AS total,
       SUM(status = 'New') AS new_count,
       SUM(status = 'Contacted') AS contacted_count,
       SUM(status = 'Resolved') AS resolved_count
FROM enquiries;
```

---

## 13. Admin authentication

**Admin panel URL:** `http://localhost/vijay-api/admin/`

### Creating the first admin (one time only)

1. Open `http://localhost/vijay-api/admin/`. While no admin exists, it sends you to **setup.php**.
2. Choose a username, an email and a password. The password needs at least 10 characters with letters and numbers.
3. The account is saved with `password_hash()`, and you are logged in.
4. **setup.php then switches itself off for good**, because it checks `admin_count() > 0` and answers 403.

Extra protection: from a computer other than the server, setup only works if `ADMIN_SETUP_KEY` is set in `backend/.env` and typed into the form. No password is written anywhere in the source code.

### Logging in (`admin/login.php` → `attempt_admin_login()`)

1. It checks the CSRF token.
2. It stops if there have been 5 failed attempts in the last 15 minutes from this computer (HTTP 429).
3. It finds the admin by **username or email**: `WHERE username = :username OR email = :email`.
4. It runs `password_verify($typedPassword, $hashFromDatabase)`.
5. If that fails, it records the attempt and shows "Incorrect username/email or password." The same message appears whether the username was wrong or the password was, so attackers learn nothing.
6. If it succeeds, it runs `login_admin()`: a **new session ID** (`session_regenerate_id(true)`), the admin's ID in `$_SESSION`, and a fresh CSRF token. Then it redirects to the dashboard.

### Protecting pages

Every admin page starts with:

```php
require_admin_page();   // not logged in → redirect to login.php
```

Admin API files use `require_admin_api()`, which answers **401** instead of redirecting. Each request also checks that the admin account still exists. A deleted account is logged out immediately.

### Logging out

`logout.php` accepts only a **POST** with a valid CSRF token. It empties `$_SESSION`, deletes the cookie and calls `session_destroy()`.

---

## 14. PHP sessions

HTTP is **stateless**: each request is independent. A **session** lets the server remember a user between requests.

1. `session_start()` creates or continues a session.
2. PHP sends the browser a cookie that holds only a random **session ID**.
3. The data, such as `$_SESSION['admin_id'] = 1`, stays **on the server** (in `E:\xamp\tmp` on XAMPP).
4. On the next request the browser sends the cookie back, and PHP loads the matching data.

Our secure settings (`includes/session.php`):

```php
ini_set('session.use_strict_mode', '1');   // refuse made-up session IDs
session_set_cookie_params([
    'httponly' => true,      // JavaScript cannot read the cookie (protects against XSS theft)
    'secure'   => is_https(),// only sent over HTTPS when the site uses HTTPS
    'samesite' => 'Lax',     // not sent with requests coming from other websites
    'path'     => '/vijay-api/',
]);
```

The admin is also logged out automatically after **2 hours of inactivity**.

---

## 15. password_hash() and password_verify()

```php
// Creating an account
$hash = password_hash('MyStrongPass2026', PASSWORD_DEFAULT);
// $hash looks like: $2y$12$Y2WpIHN.wEDqk4yOVgpKj.iI0/iIgh…   (60 characters)

// Logging in
if (password_verify($typedPassword, $hashFromDatabase)) { /* correct */ }
```

- A **hash** is one-way: you cannot turn it back into the password.
- `PASSWORD_DEFAULT` currently uses **bcrypt**. It adds a random **salt** automatically, so two people with the same password get different hashes.
- bcrypt is deliberately slow (cost 12), which makes guessing millions of passwords impractical.
- `password_needs_rehash()` upgrades old hashes automatically when PHP's default algorithm improves.
- We never use `md5()` or `sha1()` for passwords. They are fast to brute-force and have no built-in salt.

During testing we confirmed that the stored value starts with `$2y$12$` and is 60 characters long.

---

## 16. How project image uploads work

The project form uses `enctype="multipart/form-data"`, so the browser can send a file. PHP places it in `$_FILES['image']`.

`store_uploaded_image()` in `includes/projects.php` **never trusts** the upload:

| Check | Code |
| --- | --- |
| The upload succeeded | `$upload['error'] === UPLOAD_ERR_OK` |
| It is a real HTTP upload | `is_uploaded_file($tmp)` |
| Size ≤ 5 MB | `$upload['size'] <= UPLOAD_MAX_BYTES` |
| The extension is jpg, jpeg, png or webp | `pathinfo($name, PATHINFO_EXTENSION)` |
| The **real content** is an image | `(new finfo(FILEINFO_MIME_TYPE))->file($tmp)` must be image/jpeg, image/png or image/webp |
| It can be read as an image | `getimagesize($tmp)` |
| It gets a new, safe name | `bin2hex(random_bytes(16)) . '.jpg'` — the visitor's file name is thrown away |
| It is saved | `move_uploaded_file($tmp, UPLOAD_DIR . '/' . $fileName)` |

`uploads/.htaccess` adds a second layer of protection. It switches PHP off with `php_flag engine off`, removes script handlers, and allows only `.jpg`, `.jpeg`, `.png` and `.webp` files to be downloaded.

What we tested:

- A PHP file renamed to `.jpg` was rejected.
- A 6 MB file was rejected.
- A `.php` file placed directly in the folder returned **403** and did not run.

When an image is replaced or a project is deleted, the old file is deleted from disk too.

---

## 17. API endpoints

Base URL locally: `http://localhost/vijay-api`

| Method | Endpoint | Login? | Purpose |
| --- | --- | --- | --- |
| POST | `/api/submit-enquiry.php` | — | Save a contact-form enquiry (JSON) |
| GET | `/api/get-projects.php` | — | List projects for "Our Work" |
| POST | `/api/admin/login.php` | — | `{identifier, password}` → starts a session, returns `csrf_token` |
| POST | `/api/admin/logout.php` | ✓ + CSRF | End the session |
| GET | `/api/admin/check-session.php` | — | `{authenticated: true/false}` |
| GET | `/api/admin/get-enquiries.php` | ✓ | `?q=&service=&status=&page=` or `?id=` |
| POST | `/api/admin/update-enquiry.php` | ✓ + CSRF | `{id, status}` |
| POST | `/api/admin/delete-enquiry.php` | ✓ + CSRF | `{id}` |
| POST | `/api/admin/add-project.php` | ✓ + CSRF | multipart: title, location, description, image |
| POST | `/api/admin/update-project.php` | ✓ + CSRF | multipart: id, …, optional image, remove_image=1 |
| POST | `/api/admin/delete-project.php` | ✓ + CSRF | `{id}` |

For the admin JSON API, send the CSRF token in the `X-CSRF-Token` header.

**Status codes used:**

| Code | Meaning |
| --- | --- |
| 200 | OK |
| 201 | Created |
| 204 | Preflight answered |
| 400 | Bad request |
| 401 | Not logged in |
| 403 | Forbidden, or the CSRF token is wrong |
| 404 | Not found |
| 405 | Wrong HTTP method |
| 409 | Duplicate |
| 413 | Too large |
| 422 | Validation failed |
| 429 | Too many requests |
| 500 | Server error (details go to the log only) |

---

## 18. Installing locally with XAMPP

On this computer XAMPP is installed in **`E:\xamp`**. Adjust the paths if yours is elsewhere, for example `C:\xampp`.

1. **Start Apache and MySQL** in the XAMPP Control Panel.

2. **Create or update the database.**
   - It already exists on this computer. To apply the update again (it's safe), run:
     ```powershell
     E:\xamp\php\php.exe "E:\vijay associate\backend\database\migrate.php"
     ```
   - On a new computer, open phpMyAdmin → **Import** → choose `backend/database/vijay_associates.sql`.

3. **Make the backend reachable at `http://localhost/vijay-api`.**
   On this computer, `E:\xamp\htdocs\vijay-api` already contains **folder links (junctions)** pointing to `E:\vijay associate\backend`. Any change in the project folder is live immediately. Your original files were kept in `E:\xamp\htdocs\vijay-api.backup-20261129`.

   To set it up on another computer, close any editor that has the folder open, then run this in Command Prompt:
   ```cmd
   mklink /J "C:\xampp\htdocs\vijay-api" "D:\path\to\vijay associate\backend"
   ```
   You can also just copy the `backend` folder into `htdocs` and rename it `vijay-api`.

4. **Optional private settings:** copy `backend/.env.example` to `backend/.env` and edit it. Every value has a working XAMPP default.

5. **Create your admin account:** open `http://localhost/vijay-api/admin/` and follow the one-time setup page.

Quick checks:

- `http://localhost/vijay-api/dev/db-test.php` should say "PHP and MySQL are connected successfully!"
- `http://localhost/vijay-api/api/get-projects.php` should return JSON.

---

## 19. Running the React frontend

```powershell
cd "E:\vijay associate"
npm install          # first time only
npm run dev          # http://localhost:5173
```

In development, the form automatically sends enquiries to `http://localhost/vijay-api`. To use a different address, create a file called `.env.local` containing:

```
VITE_API_BASE_URL=http://localhost/vijay-api
```

To build the production files:

```powershell
npm run build        # creates dist/
npm run preview      # serves dist/ at http://localhost:4173
```

`npm run preview` runs a **production** build. If you want it to use XAMPP, add `VITE_API_BASE_URL` to a `.env.production.local` file before building.

---

## 20. Testing the complete system

These are the tests run for this delivery, with their real results.

### PHP and API (HTTP requests with curl)

| Test | Result |
| --- | --- |
| `db-test.php` connects | ✓ "PHP and MySQL are connected successfully!" |
| Valid enquiry | ✓ 201, reference VA-000002 |
| Same enquiry again | ✓ 409 "already received" |
| Empty form `{}` | ✓ 422 with 5 field errors |
| Invalid email, invalid phone `12345`, unknown service | ✓ 422 each |
| Name longer than 100 characters | ✓ 422 |
| Not JSON | ✓ 400 |
| Hidden spam field filled | ✓ 400 |
| GET instead of POST | ✓ 405 |
| SQL injection text in message | ✓ stored as plain text, tables intact |
| 6th enquiry within 10 minutes | ✓ 429 rate limit |
| Internal folders (`config/`, `includes/`, `database/`, `.htaccess`) | ✓ 403 |
| CORS: `localhost:5173` allowed, unknown website refused | ✓ |

### Database

| Test | Result |
| --- | --- |
| Migration | ✓ Ran twice without errors; the original enquiry was kept |
| Saved enquiries | ✓ Contain service_type, `+91` phone, status New and source page |
| Admin password | ✓ Stored as a 60-character bcrypt hash (`$2y$12$…`) |

### Admin panel

| Test | Result |
| --- | --- |
| One-time setup | ✓ Weak password rejected; account created; setup then returns 403 |
| Login | ✓ Wrong password → 401; login by email works; session ID changes after login |
| Lockout | ✓ 6th wrong password → 429 lockout |
| Cookie | ✓ HttpOnly, path `/vijay-api/` |
| Without login | ✓ Dashboard redirects to login; admin API answers 401 |
| Dashboard | ✓ Shows real counts |
| Enquiries | ✓ Search, service filter and status filter work |
| Status change | ✓ Works; without a CSRF token or with an invalid status it is refused |
| Logout | ✓ Only accepted via POST; afterwards the dashboard redirects to login |
| Project add (with image), edit, delete | ✓ The image file is deleted with the project |
| Bad uploads | ✓ PHP-as-JPG and 6 MB files rejected; `.php` in uploads returns 403 |
| Deleted admin account | ✓ Its existing session stops working |

### Frontend (in the browser)

| Test | Result |
| --- | --- |
| Contact form → PHP | ✓ OPTIONS 204 then POST 201; "Enquiry received" card with reference; form cleared |
| Client errors | ✓ Shown under each field; focus moves to the first error |
| Duplicate | ✓ "Already received" notice |
| Server unreachable | ✓ "Not sent" card with Call and WhatsApp buttons; typed values kept |
| Our Work | ✓ Shows a project saved in the admin panel, with its image; shows the empty state when there are none |
| Contact links | ✓ `tel:+917052563221`, `https://wa.me/917052563221`, `mailto:vijayassociates55187@gmail.com` |
| Home page | ✓ Animations unchanged, no console errors |
| Build | ✓ `npm run build` succeeds |

All test enquiries, the test project, the temporary test admin account and the rate-limit rows were **deleted afterwards**. Your original enquiry (ID 1) is untouched.

### Not tested

| Item | Why |
| --- | --- |
| **Email notification** | It needs your SMTP credentials. Without them the system correctly reports `"notification":"disabled"` and still saves the enquiry. |
| **The live Vercel site connected to a deployed PHP backend** | No PHP hosting has been set up yet |
| Safari and Firefox | Only the built-in Chromium browser was used |

### Testing it yourself

1. With Apache and MySQL running, start `npm run dev` and submit the form at `http://localhost:5173/contact`.
2. Open phpMyAdmin → `vijay_associates` → `enquiries` and see the new row.
3. Log in at `http://localhost/vijay-api/admin/`, change its status, then delete it.
4. Add a project with an image, then open `http://localhost:5173/work` and look for the "From our portfolio" section.

---

## 21. Local vs production deployment

| | Local (your PC) | Production (live) |
| --- | --- | --- |
| React site | `npm run dev` → localhost:5173 | **Vercel** (static files from `npm run build`) |
| PHP backend | XAMPP Apache → `http://localhost/vijay-api` | A **PHP host**, e.g. Hostinger, cPanel hosting, a VPS, or Railway/Render with PHP |
| Database | XAMPP MySQL, user `root`, no password | The host's MySQL with its **own user and strong password** |
| API URL in React | Automatic default | `VITE_API_BASE_URL=https://api.yourdomain.com` in **Vercel → Settings → Environment Variables**, then redeploy |
| HTTPS | Not needed | **Required** (secure cookies, no mixed-content blocking) |

**Important:** Vercel's normal static hosting **does not run PHP files**. That is why the backend must be deployed on a PHP host. Until that is done, the live site does not use the PHP backend:

- the form falls back to opening the visitor's email app (and says so honestly), and
- "Our Work" shows the empty state.

The live site should only be called connected once a real PHP backend is deployed and tested.

### Steps to deploy the backend

1. Upload the `backend/` folder to the PHP host, e.g. as `api.yourdomain.com` or `yourdomain.com/vijay-api`.
2. Create the database and import `backend/database/vijay_associates.sql`.
3. Create `backend/.env` on the server, or set the same variables in the hosting panel:
   ```
   APP_ENV=production
   APP_KEY=<long random text>
   DB_HOST=…  DB_NAME=…  DB_USER=…  DB_PASS=<strong password>
   ALLOWED_ORIGINS=https://your-site.vercel.app,https://www.yourdomain.com
   PUBLIC_BASE_URL=https://api.yourdomain.com
   ADMIN_SETUP_KEY=<one-time secret>
   ```
4. Make sure `uploads/projects/` is writable by PHP.
5. Visit `https://api.yourdomain.com/admin/setup.php`, enter the setup key and create the admin.
6. In Vercel, set `VITE_API_BASE_URL=https://api.yourdomain.com` and redeploy.
7. Test a real enquiry on the live site.

Never use `localhost` as the production API URL. On the live site, "localhost" means the **visitor's own computer**.

### Turning on email notifications (optional)

Add these to `backend/.env`. For Gmail, first turn on 2-Step Verification, then create an **App password**:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_ENCRYPTION=tls
SMTP_USERNAME=vijayassociates55187@gmail.com
SMTP_PASSWORD=<16-character app password>
MAIL_FROM=vijayassociates55187@gmail.com
NOTIFY_EMAIL=vijayassociates55187@gmail.com
```

Then submit a test enquiry. The API response includes `"notification": "sent"`, `"failed"` or `"disabled"`. Failures are written to the PHP error log, and the enquiry is saved either way. The website never tells the customer that an email was sent.

---

## 22. Security measures

| Threat | Protection in this project |
| --- | --- |
| SQL injection | PDO prepared statements everywhere, with `ATTR_EMULATE_PREPARES => false` |
| XSS (script injection) | `htmlspecialchars()` through `e()` on all output; a strict Content-Security-Policy in the admin |
| Stolen or guessed passwords | bcrypt `password_hash()`; 5-attempt login lockout; identical error messages |
| Session hijacking or fixation | `session_regenerate_id(true)` at login; HttpOnly + SameSite cookie; strict mode; 2-hour idle timeout |
| CSRF (forged requests) | A random token in every admin form and in the API header, checked with `hash_equals()`; logout is POST-only |
| Spam | Rate limit (5 per 10 minutes), duplicate detection, hidden honeypot field |
| Other websites calling the API | CORS allow-list, never `*`; admin endpoints refuse unknown origins |
| Malicious uploads | finfo MIME check, `getimagesize()`, size limit, random names, PHP disabled in `uploads/` |
| Leaked secrets | `.env` is outside Git (`.gitignore`) and blocked by `.htaccess`; no passwords in source code |
| Error details leaking | `display_errors = 0`; errors go to the log; visitors see a generic message |
| Clickjacking | `X-Frame-Options: DENY` and `frame-ancestors 'none'` |
| Directory browsing | `Options -Indexes` |
| Unsafe redirects after login | `?next=` is only accepted for admin pages |
| Privacy | IP addresses are stored only as salted SHA-256 hashes |

---

## 23. Common errors and solutions

| Problem | Cause and fix |
| --- | --- |
| Form says "We could not reach our server" | Apache isn't running, or the API URL is wrong. Start Apache and open `http://localhost/vijay-api/api/get-projects.php`. |
| "CORS policy" error in the browser console | The page's address isn't in `ALLOWED_ORIGINS`. Add it, e.g. `http://localhost:5173`, to `backend/.env`. |
| "The service is temporarily unavailable" | MySQL is stopped, or the database settings are wrong. Start MySQL and check `DB_*` in `.env`. |
| 403 on `config/…` or `includes/…` | This is intentional — those files are internal. |
| 404 at `/vijay-api/…` | The `htdocs\vijay-api` link or folder is missing. See [section 18](#18-installing-locally-with-xampp). |
| Image upload "too large" | The limit is 5 MB. Compress the image, or use WebP. |
| Can't create a second admin | setup.php only creates the **first** admin. Add more through phpMyAdmin with a `password_hash()` value. |
| Forgot the admin password | In phpMyAdmin, delete the admin row; setup.php becomes available again. Or update `password` with the result of `php -r "echo password_hash('NewPass123', PASSWORD_DEFAULT);"`. |
| "Too many failed attempts" | Wait 15 minutes, or run `DELETE FROM rate_limits WHERE action='admin_login';` |
| "Port 80 in use" when starting Apache | Another program (Skype, IIS) is using port 80. Close it or change Apache's port. |
| Live site form opens the email app | `VITE_API_BASE_URL` isn't set in Vercel. Deploy the PHP backend first, then set it. |

PHP errors are written to `E:\xamp\php\logs\php_error_log`, and Apache errors to `E:\xamp\apache\logs\error.log`.

---

## 24. Important PHP concepts used

| Concept | Where |
| --- | --- |
| `require_once` / including files | `includes/bootstrap.php` loads everything once |
| Constants (`define`) | `config/config.php`, e.g. `SERVICE_TYPES` |
| Arrays and associative arrays | Validation errors: `$errors['email'] = '…'` |
| Functions with type declarations | `function find_enquiry(int $id): ?array` |
| Superglobals | `$_POST`, `$_GET`, `$_FILES`, `$_SESSION`, `$_SERVER` |
| `php://input` + `json_decode` / `json_encode` | Reading and writing JSON in the API |
| `header()` and `http_response_code()` | JSON responses, redirects, security headers |
| PDO and exceptions (`try`/`catch`) | `config/database.php`, the API exception handler |
| Sessions | `session_start()`, `$_SESSION`, `session_regenerate_id()`, `session_destroy()` |
| Hashing | `password_hash`, `password_verify`, `hash('sha256')`, `hash_equals` |
| Random values | `random_bytes()` for CSRF tokens and file names |
| Regular expressions | `preg_match` for phone numbers and names |
| Filters | `filter_var($email, FILTER_VALIDATE_EMAIL)` |
| File handling | `move_uploaded_file`, `unlink`, `finfo`, `getimagesize` |
| Output escaping | `htmlspecialchars()` |
| Sockets (advanced) | `stream_socket_client()` in the SMTP mailer |
| Post/Redirect/Get | Admin forms redirect after POST, so refreshing doesn't repeat an action |

---

## 25. Viva questions and answers

There are 30 viva questions with short answers in **[PHP_VIVA_QUESTIONS.md](PHP_VIVA_QUESTIONS.md)**.

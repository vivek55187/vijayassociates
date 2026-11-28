# PHP Viva Questions — Vijay Associates Project

These are short, clear answers based on **this project**. File names refer to the `backend/` folder.

---

### Basics

**1. What is PHP, and why did you use it in this project?**
PHP is a server-side scripting language. Its code runs on the web server, not in the browser. We used it to build the backend: it receives the contact form data, checks it, saves it in MySQL and runs the admin panel.

**2. If the website is built in React, why do you need PHP at all?**
React runs in the visitor's browser and cannot safely connect to a database, because the password would be visible to everyone. PHP runs on the server, keeps the database credentials private, and exposes only safe API endpoints.

**3. What is an API? Give an example from your project.**
An API is a set of URLs that programs use to exchange data. For example, React sends a POST request to `/api/submit-enquiry.php`, and PHP replies with JSON such as `{"success": true, "reference": "VA-000012"}`.

**4. What is JSON, and how do you use it in PHP?**
JSON is a text format for data. `json_decode(file_get_contents('php://input'), true)` turns the JSON sent by React into a PHP array. `json_encode($array)` turns PHP data back into JSON for the response.

**5. What is the difference between GET and POST?**
GET sends data in the URL. We use it for reading data, such as listing projects or filtering enquiries. POST sends data in the request body. We use it for actions that change data, such as submitting an enquiry, logging in, updating or deleting. POST data is not saved in browser history or bookmarks.

**6. Why is the contact form data not in `$_POST`?**
`$_POST` is filled only for normal HTML form encodings. React sends `Content-Type: application/json`, so we read the raw body from `php://input` and decode it ourselves.

**7. What are superglobals? Which ones did you use?**
They are built-in arrays that are available everywhere in PHP. We used:

- `$_POST` — admin forms
- `$_GET` — search, filters, page numbers
- `$_FILES` — image uploads
- `$_SESSION` — the logged-in admin
- `$_SERVER` — request method, IP address and Origin header

---

### Database and PDO

**8. What is PDO?**
PHP Data Objects: PHP's built-in database layer. It supports prepared statements and exceptions, and it works with many database types. Our connection is in `config/database.php`.

**9. What is SQL injection, and how did you prevent it?**
It is an attack where user input changes an SQL command. We use **prepared statements**:

```php
$stmt = db()->prepare('SELECT * FROM enquiries WHERE id = :id');
$stmt->execute([':id' => $id]);
```

The data is sent separately from the SQL, so it can never become part of the command. We tested this with the text `Robert'); DROP TABLE enquiries;--`, which was stored safely as plain text.

**10. What does `PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION` do?**
Every database error throws a `PDOException`. We catch it, write the details to the log, and show the visitor only a polite general message.

**11. Explain the CRUD operations in your project.**

| Operation | SQL | Example |
| --- | --- | --- |
| Create | `INSERT INTO enquiries …` | A new enquiry |
| Read | `SELECT … LIMIT … OFFSET …` | The admin enquiry list, with search and pagination |
| Update | `UPDATE enquiries SET status = …` | Changing the status |
| Delete | `DELETE FROM enquiries WHERE id = …` | Removing an enquiry |

Projects use the same four operations.

**12. How did you add the `service_type` column without losing existing data?**
With a safe migration (`database/migrate.php`). It first checks `information_schema.COLUMNS`, and only if the column is missing it runs `ALTER TABLE enquiries ADD COLUMN service_type VARCHAR(50) NULL AFTER phone`. No table was dropped. The existing enquiry was kept, and a backup was taken first.

**13. How does pagination work?**
We count all matching rows with `COUNT(*)`, then fetch one page with `LIMIT 10 OFFSET (page - 1) × 10`. With 10 rows per page, page 3 shows rows 21 to 30.

**14. What is `lastInsertId()`?**
It returns the auto-increment ID of the row just inserted. We use it to give the customer a reference number such as `VA-000012`.

---

### Validation and security

**15. Why validate on the server if React already validates?**
Browser checks can be skipped by anyone, for example with curl or Postman. The server must never trust incoming data, so PHP repeats every check in `validate_enquiry()`.

**16. How do you validate an Indian phone number?**
`normalize_indian_phone()` removes spaces and dashes, and strips a `+91`, `91` or `0` prefix. It then checks with `preg_match('/^[6-9]\d{9}$/', $digits)` that 10 digits remain, starting with 6 to 9, and stores the number as `+91XXXXXXXXXX`.

**17. What is XSS, and how did you prevent it?**
Cross-site scripting means injecting `<script>` code into a page. Every value printed in the admin panel passes through `e()`, which uses `htmlspecialchars()`, so HTML tags are shown as text. The admin panel also sends a Content-Security-Policy header that allows only its own scripts.

**18. What is CSRF, and how did you protect against it?**
Cross-site request forgery tricks a logged-in admin's browser into sending a request it didn't intend. Every admin form contains a random token (`csrf_token()`, made with `random_bytes(32)`). PHP compares it with the session copy using `hash_equals()`, and any request with a wrong or missing token is refused.

**19. What is CORS?**
It is a browser rule that blocks a web page from reading responses from a different origin unless the server allows it. `includes/cors.php` allows only the origins listed in `ALLOWED_ORIGINS` (for example `http://localhost:5173`), never the wildcard `*`.

**20. How did you stop spam on the contact form?**
Three ways:

- **Rate limiting:** at most 5 enquiries per 10 minutes per visitor (the IP is stored as a hash), otherwise HTTP 429.
- **Duplicate detection:** the same email, phone and message within 15 minutes gives HTTP 409.
- **Honeypot:** a hidden field that only bots fill in.

**21. Why don't you show database errors to the user?**
They can reveal table names, file paths or credentials to attackers. We set `display_errors = 0`, log the error with `error_log()`, and return a general message with HTTP 500.

---

### Authentication and sessions

**22. What is a session?**
A session stores user data on the server between requests, because HTTP itself is stateless. The browser holds only a random session ID in a cookie. After login we set `$_SESSION['admin_id']`.

**23. Why call `session_regenerate_id(true)` after login?**
To prevent session fixation. If an attacker had planted a known session ID, it becomes useless because the logged-in session gets a new one.

**24. Explain `password_hash()` and `password_verify()`.**
`password_hash($password, PASSWORD_DEFAULT)` creates a one-way bcrypt hash with a random salt, such as `$2y$12$…`. `password_verify($typed, $hash)` checks a typed password against it. The real password is never stored and cannot be recovered from the hash.

**25. Why not use `md5()` for passwords?**
MD5 is very fast and has no built-in salt, so passwords can be cracked quickly with precomputed tables or brute force. bcrypt is deliberately slow and salted.

**26. How is the admin panel protected?**
Every admin page calls `require_admin_page()`, which redirects to login if there is no valid session. On top of that:

- Login is locked after 5 wrong attempts in 15 minutes.
- The session cookie is HttpOnly and SameSite.
- There is a 2-hour idle timeout.
- Logout only works by POST with a CSRF token.
- A session stops working immediately if its admin account is deleted.

**27. How was the first admin created without hardcoding a password?**
Through `admin/setup.php`, which works only while the `admins` table is empty. From another computer it also needs the `ADMIN_SETUP_KEY` from `.env`. The admin chooses a password, which is saved only as a hash, and the page then disables itself permanently.

---

### Files, email and deployment

**28. How do you upload images securely?**
`store_uploaded_image()` does the following:

- checks the upload error code and `is_uploaded_file()`,
- limits the size to 5 MB,
- checks the extension, then the **real MIME type** with `finfo` and the image itself with `getimagesize()`,
- renames the file to random hex characters, e.g. `bin2hex(random_bytes(16)).jpg`,
- saves it with `move_uploaded_file()`.

`uploads/.htaccess` also switches PHP execution off in that folder.

**29. How does the email notification work, and what happens if it fails?**
`includes/mailer.php` sends a plain-text email through SMTP, for example Gmail with an App password set in `.env`. The enquiry is **saved first**. The email result (`sent`, `failed` or `disabled`) is reported honestly and never stops the enquiry from being saved. The visitor is never told that an email was sent.

**30. Can the PHP backend run on Vercel? How do you deploy it?**
Not on Vercel's normal static hosting, which doesn't run PHP. To deploy:

1. Put the React build on Vercel.
2. Host the `backend/` folder on a PHP host with MySQL, using HTTPS.
3. Set the database details and `ALLOWED_ORIGINS` in the server's `.env`.
4. Set `VITE_API_BASE_URL` in Vercel to the backend's HTTPS address.

Never use `localhost` in production.

---

### Bonus quick-fire answers

| Question | Answer |
| --- | --- |
| What does `require_once` do? | Includes a file once; it is a fatal error if the file is missing. |
| `include` vs `require`? | `include` only warns if the file is missing; `require` stops the script. |
| What does `header('Location: …')` do? | Redirects the browser. Always call `exit` afterwards. |
| What is `http_response_code(422)`? | It sets the HTTP status, here "Unprocessable Entity", which we use for validation errors. |
| What is `filter_var()`? | A built-in validator, e.g. `FILTER_VALIDATE_EMAIL`. |
| What does `trim()` do? | Removes spaces from the start and end of a string. |
| What is `.htaccess`? | An Apache configuration file for a folder. We use it to block internal folders and disable PHP in `uploads/`. |
| What is the Post/Redirect/Get pattern? | After a form POST, the page redirects to a GET page, so pressing refresh doesn't repeat the action. |

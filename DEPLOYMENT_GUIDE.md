# Vijay Associates — Deployment Guide

This guide takes the website from your computer (XAMPP) to the internet. Each step is written for a beginner.

---

## The big picture

The project has **three parts**, and they are hosted in **two different places**:

```
                    ┌────────────────────────────────────┐
   Visitors ───────►│  VERCEL  (React website)           │  https://your-project.vercel.app
                    │  static files only — NO PHP        │
                    └───────────────┬────────────────────┘
                                    │ fetch() over HTTPS
                                    ▼
                    ┌────────────────────────────────────┐
                    │  PHP HOSTING  (Apache + PHP 8)      │  https://api.yourdomain.com
                    │   /api/     ← JSON API              │
                    │   /admin/   ← admin panel (sessions)│
                    │   MySQL database                     │
                    └────────────────────────────────────┘
   Owner (admin) ──► https://api.yourdomain.com/admin/
```

**Why two places?** Vercel's normal hosting only serves ready-made files (HTML, JavaScript, CSS, images). It **cannot run PHP**, so the PHP backend and admin panel must go on a host that supports PHP and MySQL. Examples are Hostinger, Bluehost, GoDaddy and other cPanel hosts, or a VPS.

### Local vs production at a glance

| | Local (your PC) | Production (live) |
| --- | --- | --- |
| Website | `npm run dev` → `http://localhost:5173` | Vercel → `https://your-project.vercel.app` |
| PHP API | XAMPP → `http://localhost/vijay-api/api/` | `https://api.yourdomain.com/api/` |
| Admin panel | `http://localhost/vijay-api/admin/` | `https://api.yourdomain.com/admin/` |
| Database | XAMPP MySQL, user `root`, no password | Host's MySQL, its own user + strong password |
| Backend settings | Built-in defaults (no `.env` needed) | `backend/.env` on the server (from `.env.production.example`) |
| `VITE_API_BASE_URL` | Not needed (defaults to localhost) | Must be set in Vercel to the **https** backend address |
| HTTPS | Not used | **Required** |

> **Golden rules**
> - Never put passwords, database details or SMTP passwords in GitHub, in the React code, or in chat.
> - Never use `localhost` as the production API URL. On the live site, "localhost" means the **visitor's own computer**.
> - The build checks this for you: a production build **stops with an error** if `VITE_API_BASE_URL` contains `localhost` or doesn't start with `https://`.

---

## Part A — Deploy the React website to Vercel

### Step 1. Put the project on GitHub

1. Create a free account at <https://github.com> and click **New repository**. Name it, for example, `vijay-associates`, and set it to **Private**.
2. In PowerShell, inside the project folder, run:

   ```powershell
   cd "E:\vijay associate"
   git init
   git add .
   git commit -m "Vijay Associates website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/vijay-associates.git
   git push -u origin main
   ```

3. `.gitignore` already keeps these **out** of GitHub:
   - `node_modules`
   - `dist`
   - every `.env` file
   - `backend/.env`
   - uploaded images
   - database backups (they contain customer data)
   - the `deploy/` folder

   Before you push, check the list with `git status`. No `.env` file should appear in it.

### Step 2. Connect GitHub to Vercel

1. Go to <https://vercel.com> and click **Sign up → Continue with GitHub**.
2. Click **Add New… → Project**, find `vijay-associates`, and click **Import**.
3. Vercel reads [`vercel.json`](vercel.json) and fills in the settings automatically:
   - Framework: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Don't add environment variables yet (see Part D). Click **Deploy**.
5. After about a minute you get an address like `https://vijay-associates.vercel.app`. Write it down — the backend needs it for CORS.

From now on, **every `git push` to `main` redeploys the site automatically**.

### What `vercel.json` does

| Setting | Purpose |
| --- | --- |
| `rewrites` | Sends every page address (`/about`, `/work`, `/gorakhpur`, `/contact`, `/brand`) to `index.html`, so opening or refreshing any page works. React Router then shows the right page. `/assets/` and `/brand/` files are served directly. |
| `headers` | Long caching for the hashed JS/CSS files, and basic security headers. |

### Step 3. Vite environment variables

Vite only exposes variables that start with **`VITE_`**. They are **written into the JavaScript files at build time**, which has two consequences:

- They are **public**: anyone can read them in the browser. Never put secrets in a `VITE_` variable.
- After changing one in Vercel, you must **redeploy** for it to take effect.

| Variable | Production value | Required? |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://api.yourdomain.com` (the PHP backend, no trailing slash) | **Yes**, once the backend is live |
| `VITE_SITE_URL` | `https://vijay-associates.vercel.app` (or your own domain) | Recommended |
| `VITE_CONTACT_EMAIL` / `VITE_CONTACT_PHONE` / `VITE_WHATSAPP_NUMBER` | Leave empty — the real details are already the defaults | No |
| `VITE_OFFICE_ADDRESS`, `VITE_MAP_*` | Leave empty — the office address and map are already the defaults | No |

Until `VITE_API_BASE_URL` is set, the live site still works:

- the contact form opens the visitor's email app with the enquiry written out, and says so honestly, and
- "Our Work" shows its "portfolio being curated" message.

---

## Part B — Deploy the PHP backend and admin panel

These steps use a typical **cPanel** host, such as Hostinger or GoDaddy. Other PHP hosts work the same way with slightly different menus.

**What the host must offer:**

- PHP **8.1 or newer**, with the PDO MySQL, fileinfo and openssl extensions (all standard)
- MySQL or MariaDB
- Apache with `.htaccess` support
- **Free SSL** (Let's Encrypt)

### Step 4. Choose the backend address

The cleanest option is a **subdomain** of your own domain, for example `api.yourdomain.com`:

1. In cPanel, go to **Domains → Create a new domain** (or **Subdomains**).
2. Enter `api.yourdomain.com`.
3. Choose its document root, e.g. `public_html/api`.

No domain yet? Most hosts give you a free temporary address, which also works. You can also place the backend in a folder such as `yourdomain.com/vijay-api`.

### Step 5. Build the upload package and upload it

On your computer, run:

```powershell
cd "E:\vijay associate"
powershell -ExecutionPolicy Bypass -File scripts\package-backend.ps1
```

This creates `deploy\vijay-api-backend.zip` with everything the server needs. It leaves out:

- `.env` files
- the local `dev/` test pages
- database backups
- images uploaded on your computer

It also writes the zip with forward slashes, so Linux servers unpack the folders correctly.

Then, in cPanel:

1. Open **File Manager** and go to the subdomain's folder (e.g. `public_html/api`).
2. **Upload** `vijay-api-backend.zip`, right-click it and choose **Extract**, then delete the zip.
3. You should now see `api/`, `admin/`, `config/`, `includes/`, `uploads/`, `database/` and `.htaccess` directly inside that folder. Turn on **Settings → Show hidden files** to see `.htaccess`.
4. Make sure `uploads/projects/` is **writable** by PHP. Its permissions are usually `755`; use `775` if uploads fail.

### Step 6. Create the production MySQL database

In cPanel, open **MySQL® Databases**:

1. **Create New Database**, e.g. `vijay_associates`. cPanel adds a prefix, giving something like `abcd_vijay_associates`.
2. **Add New User**, e.g. `abcd_vijayapp`, with a **strong generated password**. Keep it in a password manager — don't paste it anywhere public.
3. **Add User To Database** and tick **ALL PRIVILEGES**.

### Step 7. Import the database structure

1. In cPanel, open **phpMyAdmin**, then click your new database in the left list.
2. Go to **Import → Choose file**, select **`backend/database/vijay_associates_hosting.sql`**, and click **Import**. This version has no `CREATE DATABASE` or `USE` lines, because cPanel databases already exist and their names have a prefix. This creates the `admins`, `enquiries`, `projects` and `rate_limits` tables with the final structure.
3. Optional — move existing data from XAMPP: in your **local** phpMyAdmin, select `vijay_associates` → `enquiries` → **Export** (SQL, data only), then import that file into the live database.

The SQL file contains **no admin account and no passwords**. You create the admin safely in Step 11.

### Step 8. Configure the PHP database connection (`.env`)

The backend reads all private settings from a file called **`.env`** in the backend folder. It is never in GitHub, and Apache blocks it from the web: `.htaccess` refuses all dot-files, and we tested this returns 403.

1. In File Manager, open the backend folder, **copy** `.env.production.example` and name the copy **`.env`**.
2. Edit `.env`:

   ```ini
   APP_ENV=production
   APP_KEY=<40+ random characters>
   DB_HOST=localhost
   DB_NAME=abcd_vijay_associates
   DB_USER=abcd_vijayapp
   DB_PASS=<the strong password from Step 6>
   ALLOWED_ORIGINS=https://vijay-associates.vercel.app
   PUBLIC_BASE_URL=https://api.yourdomain.com
   ADMIN_SETUP_KEY=<a one-time secret you invent>
   ```

   To get a random `APP_KEY`, run this on your PC and paste the result:
   ```powershell
   E:\xamp\php\php.exe -r "echo bin2hex(random_bytes(24));"
   ```

Some hosts have an **Environment Variables** screen. You can enter the same names there instead of creating the file.

With `APP_ENV=production`, the backend also checks itself and writes a warning to the **server error log** if:

- `APP_KEY` is weak,
- the database user is `root` or has an empty password,
- `ALLOWED_ORIGINS` has no `https://` site, or
- `PUBLIC_BASE_URL` isn't `https://`.

### Step 9. Configure CORS

CORS decides **which websites may call your API**. In production, `ALLOWED_ORIGINS` must list only your real site address or addresses:

```ini
ALLOWED_ORIGINS=https://vijay-associates.vercel.app,https://www.yourdomain.com
```

Rules for the values:

- Start with `https://`, with no slash at the end and no path. Type it exactly as it appears in the browser's address bar.
- In production, any `http://` or `localhost` entries are **ignored automatically**.
- The wildcard `*` is never used.
- The admin JSON endpoints **refuse** every website that isn't on the list.

If you later add a custom domain in Vercel, add it to this list too.

### Step 10. Enable HTTPS

1. In cPanel, open **SSL/TLS Status** (or **Let's Encrypt SSL**) and run **AutoSSL** or **Issue** for `api.yourdomain.com`. On Vercel, HTTPS is automatic.
2. The backend's `.htaccess` then **redirects all HTTP traffic to HTTPS** and sends an HSTS header. This is skipped automatically on localhost.
3. With `APP_ENV=production`, the admin session cookie is always sent with **Secure**, **HttpOnly** and **SameSite=Lax**.
4. Some hosts handle HTTPS through a proxy. If the admin login keeps returning you to the login page, add `TRUST_PROXY=1` to `.env`.

### Step 11. The admin panel URL and the first admin account

- **Admin panel:** `https://api.yourdomain.com/admin/`
- **API:** `https://api.yourdomain.com/api/`

To create the first admin:

1. Open `https://api.yourdomain.com/admin/`. While no admin exists, it opens the **one-time setup page**.
2. Enter the `ADMIN_SETUP_KEY` from `.env`, then your username, email and a strong password (at least 10 characters, letters and numbers).
3. The account is saved with `password_hash()`, and the setup page **switches itself off** for good.
4. Now **remove** the `ADMIN_SETUP_KEY` line from `.env`. It is no longer needed.

The admin panel protects itself:

- PHP sessions, with an automatic logout after 2 hours idle
- CSRF tokens on every form
- a 15-minute lockout after 5 wrong passwords
- `X-Frame-Options` and Content-Security-Policy headers
- a robots `noindex` tag

### Step 12. Connect the website to the backend (production API URL)

1. In Vercel, open your project → **Settings → Environment Variables**.
2. Add `VITE_API_BASE_URL` = `https://api.yourdomain.com`, for the **Production** environment.
3. Go to **Deployments**, open the ⋯ menu on the latest one, and click **Redeploy**. The variable is written into the files during the build.

If the value contains `localhost` or `http://`, the build **fails on purpose** with a clear message.

---

## Part C — Test the live site

### Test the API in the browser

Open `https://api.yourdomain.com/api/get-projects.php`. You should see:

```json
{"success":true,"count":0,"projects":[]}
```

These should **not** open — each should show `403 Forbidden`:

- `https://api.yourdomain.com/.env`
- `https://api.yourdomain.com/config/config.php`
- `https://api.yourdomain.com/database/vijay_associates.sql`

### Test the live contact form

1. Open `https://<your-site>.vercel.app/contact`.
2. The button should say **Send enquiry**. If it says "Send via email", `VITE_API_BASE_URL` wasn't set before the build — redo Step 12.
3. Fill in a real test (your own name, email and 10-digit mobile), choose a service, and send it.
4. You should see **"Enquiry received"** with a reference such as `VA-000001`, and the form should clear.
5. Check the row in cPanel → phpMyAdmin → `enquiries`, or in the admin panel.

### Verify the live admin login

1. Open `https://api.yourdomain.com/admin/` and log in with the account from Step 11.
2. The dashboard should count the test enquiry. Open it, change its status to **Contacted**, then delete it.
3. Add a real project with an image under **Projects**, then open `/work` on the live site. It should appear under "From our portfolio".
4. Click **Log out**. Opening `/admin/dashboard.php` should now send you back to the login page.

### Optional: email notifications for new enquiries

Add these to the server's `.env`. For Gmail, first turn on **2-Step Verification**, then create an **App password** under Google Account → Security → App passwords:

```ini
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_ENCRYPTION=tls
SMTP_USERNAME=vijayassociates55187@gmail.com
SMTP_PASSWORD=<16-character app password>
MAIL_FROM=vijayassociates55187@gmail.com
NOTIFY_EMAIL=vijayassociates55187@gmail.com
```

Send a test enquiry and check the inbox. If no email arrives, look in the server's error log for a line starting with `[mail]`. The enquiry is **always saved anyway**, and visitors are never told that an email was sent.

---

## Part D — Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| Vercel build fails: "cannot use localhost" | `VITE_API_BASE_URL` points to localhost. Set it to the `https://` backend address and redeploy. |
| Vercel build fails for another reason | Open the build log in Vercel. Run `npm run build` on your PC to reproduce it, fix it, then push again. |
| Refreshing `/about` gives 404 on Vercel | `vercel.json` is missing from the repository. Make sure it's committed at the project root. |
| Live form says "We could not reach our server" | The backend address is wrong or down. Open `https://api.yourdomain.com/api/get-projects.php` directly. |
| Browser console: "blocked by CORS policy" | The site's exact address isn't in `ALLOWED_ORIGINS`, or it uses `http`, or has a trailing slash or `www` mismatch. Fix `.env`. No redeploy is needed for backend changes. |
| Browser console: "Mixed Content" | The API URL uses `http://`. It must be `https://`. |
| "The service is temporarily unavailable" | Wrong `DB_*` values, or the user isn't added to the database. Re-check Steps 6–8. |
| 500 error on every PHP page | Look at cPanel → **Errors** or `error_log` in the backend folder. Common causes: PHP older than 8.1 (switch to 8.1+ in **Select PHP Version**), or a missing `pdo_mysql`. |
| Admin login loops back to the login page | The cookie isn't kept. Make sure you use **https://** for the admin; try `TRUST_PROXY=1`; clear cookies. |
| "Too many failed attempts" | Wait 15 minutes, or in phpMyAdmin run `DELETE FROM rate_limits WHERE action='admin_login';` |
| Setup page says "Setup locked" | Add `ADMIN_SETUP_KEY` to `.env`, reload, and type it into the form. |
| Forgot the admin password | In phpMyAdmin, delete the row in `admins`. The setup page then works again — you'll need `ADMIN_SETUP_KEY` in `.env`. |
| Project images don't show on the live site | `PUBLIC_BASE_URL` is wrong or uses http, or `uploads/projects/` isn't writable. |
| Image upload says "too large" | The site limit is 5 MB. Also check the host's `upload_max_filesize` under **Select PHP Version → Options**. |
| `.htaccess` errors (500 after upload) | The host may not allow some directives. Ask the host whether `mod_rewrite` and `mod_headers` are on. |
| Office map shows the wrong spot | See **About the office map** below. |

---

## About the office map

The Contact page shows the address **Vijay Bhawan, Shivpur Road, Singhariya, Gorakhpur, Uttar Pradesh, India**. It uses a standard Google Maps embed that needs **no API key**.

We tested this: Google Maps does **not** have a listing for "Vijay Bhawan" in Gorakhpur. A search including that name sends people to a *different* "Vijay Bhawan" in Kerakat, Jaunpur district. So the map, **Get directions** and **View on Google Maps** links search for **Shivpur Road, Singhariya, Gorakhpur**, which Google correctly resolves to Shivpur Rd, Gorakhpur 273008. The full address, including Vijay Bhawan, is still shown on the page.

**For an exact pin on the building:**

1. Create a free **Google Business Profile** for Vijay Associates at the office location. Google verifies the address.
2. Once it appears on Google Maps, open it and click **Share**:
   - **Embed a map** → copy only the `src="…"` value → put it in Vercel as `VITE_MAP_EMBED_URL`.
   - **Send a link** → copy it → put it in Vercel as `VITE_MAP_LINK` and `VITE_MAP_DIRECTIONS_LINK`.
3. Redeploy.

---

## Checklist of manual actions

These steps need your accounts, so they can't be done for you:

- [ ] Create a GitHub repository and push the project (Step 1)
- [ ] Import the repository into Vercel (Step 2) and note the `.vercel.app` address
- [ ] Buy or choose PHP hosting with MySQL and SSL, and point a (sub)domain at it (Step 4)
- [ ] Run `scripts\package-backend.ps1`, then upload and extract the zip (Step 5)
- [ ] Create the database and user, and import the SQL structure (Steps 6–7)
- [ ] Create `.env` on the server with real values (Step 8). Never commit or share it.
- [ ] Set `ALLOWED_ORIGINS` to the Vercel address (Step 9)
- [ ] Enable SSL for the backend domain (Step 10)
- [ ] Create the admin account with the setup key, then remove the key (Step 11)
- [ ] Set `VITE_API_BASE_URL` in Vercel and redeploy (Step 12)
- [ ] Run the live tests in Part C
- [ ] Optional: Gmail App password for email notifications
- [ ] Optional: Google Business Profile for an exact map pin

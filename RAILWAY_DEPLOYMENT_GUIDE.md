# Deploying the PHP Backend + Admin Panel on Railway

This guide deploys **only** the PHP backend (API + admin dashboard) from the `backend/` folder of `vivek55187/vijayassociates`. The React website stays on **Vercel**, and its code is not changed.

```
 Vercel (unchanged)                         Railway
┌──────────────────────────┐   HTTPS    ┌──────────────────────────────┐     private      ┌──────────────┐
│ React site               │ ─────────► │ "vijay-api" service           │ ───────────────► │ MySQL        │
│ VITE_API_BASE_URL = ──────────────────►│ Docker: PHP 8.3 + Apache      │  network         │ (Railway DB) │
└──────────────────────────┘            │ /api/  /admin/  /health.php   │                  └──────────────┘
                                         │ Volume → /uploads/projects    │
                                         └──────────────────────────────┘
```

---

## 0. Why Railway picked up Node.js, and the fix

Railway is reading the **repository root**, which contains the React app (`package.json`), so it detects Node.js.

The fix is to point the service at the backend folder:

| Railway setting | Value |
| --- | --- |
| **Root Directory** | **`/backend`** |
| Builder | Dockerfile — picked automatically, because `backend/Dockerfile` exists |
| Config-as-code file | `/backend/railway.json` — set it only if Railway doesn't pick it up |

Once the Root Directory is `/backend`, Railway builds only that folder with its `Dockerfile`, and the React app is ignored.

---

## 1. What's in the `backend/` folder for Railway

| File | Purpose |
| --- | --- |
| `Dockerfile` | PHP **8.3 + Apache**, with **pdo** and **pdo_mysql** plus OPcache. fileinfo, openssl and mbstring are built in. Runs in production mode. |
| `docker/apache-site.conf` | Apache site that listens on **`${PORT}`** — the port Railway assigns — with `.htaccess` enabled |
| `docker/php-production.ini` | Errors go to the logs (never shown to visitors), 8 MB upload limit, secure session defaults, IST timezone |
| `docker/entrypoint.sh` | On every start: makes the uploads volume writable, **creates or upgrades the database tables** (safe, never deletes), then starts Apache |
| `railway.json` | Dockerfile builder, health check `/health.php`, restart on failure, **1 replica** |
| `health.php` | Health endpoint: `200 {"status":"ok","database":"ok"}`, or `503` if MySQL is down |
| `database/install.php` | Creates any missing tables, then runs `migrate.php`. Runs automatically at start-up (`AUTO_MIGRATE=1`). |
| `.dockerignore` | Keeps `.env` files, `dev/` test pages, database backups and local uploads **out of the image** |
| `.gitattributes` | Keeps Linux line endings for the scripts, so they run inside the container |

### What the PHP code does automatically on Railway

When the `RAILWAY_ENVIRONMENT` variable is present (Railway sets it):

- `APP_ENV` becomes **production**.
- **TRUST_PROXY** turns on: PHP reads `X-Forwarded-Proto` for HTTPS, and `X-Real-IP` or the **last** `X-Forwarded-For` entry for the visitor's IP. A faked first entry is ignored.
- Session cookies are **Secure + HttpOnly + SameSite=Lax**.
- **PUBLIC_BASE_URL** defaults to `https://<RAILWAY_PUBLIC_DOMAIN>`, so project image links are correct.
- **CORS** accepts only `https://` websites listed in `ALLOWED_ORIGINS`.
- The **admin setup page always requires `ADMIN_SETUP_KEY`**. On Railway, no request counts as "local".

The **database connection** is read in this order:

1. `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`
2. Railway's `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`
3. `MYSQL_URL` or `DATABASE_URL` (`mysql://user:pass@host:port/db`)

No credentials are written in the code.

---

## 2. Push this branch to GitHub

All Railway files are on the branch **`railway/php-backend`**. Either merge it into `main` or select that branch in Railway:

```powershell
cd "E:\vijay associate"
git push -u origin railway/php-backend
```

Before pushing, `git status` should **not** list any `.env` file, `backend/database/backups/` or `deploy/`. They are all in `.gitignore`.

---

## 3. Create the services on Railway

### 3.1 The backend service

1. Open your Railway project and click the service connected to `vivek55187/vijayassociates`.
2. Go to **Settings → Source**:
   - **Root Directory:** `/backend`
   - **Branch:** `railway/php-backend` (or `main` after you merge)
3. Go to **Settings → Build**. The builder should now say **Dockerfile**. If it still says Railpack or Nixpacks, set **Config-as-code path** to `/backend/railway.json`, or choose Dockerfile manually.
4. Rename the service `vijay-api` (optional, but used below).

### 3.2 Railway MySQL

1. In the same project, click **+ New → Database → Add MySQL**. Railway creates a service called **MySQL** with its own variables: `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`, `MYSQL_URL`, and others.
2. You don't need to import any SQL by hand. On first start, the backend creates the `admins`, `enquiries`, `projects` and `rate_limits` tables itself.

### 3.3 Persistent storage for project images (volume)

A container's own disk is **wiped on every deploy**, so uploaded images need a **Railway Volume**:

1. Right-click the `vijay-api` service and choose **Attach Volume** (or use **+ New → Volume** and choose the service).
2. **Mount path:** `/var/www/html/uploads/projects`
3. The start-up script gives the folder to Apache automatically. The protective `uploads/.htaccess` lives one level up, inside the image, so **PHP still cannot run inside the uploads folder**.

**Recommended approach:**

| Option | When to use it |
| --- | --- |
| **Railway Volume** (above) | Simple. Images live next to the app and survive redeploys. Requires **1 replica**, which `railway.json` already sets. |
| Object storage (S3, Cloudflare R2, Backblaze) | Only if you later need several replicas or a CDN. That needs code changes, which are not included. |

Back up the volume occasionally — download it, or keep the original photos.

---

## 4. Environment variables

In **`vijay-api` → Variables**, click **New Variable**, or use **Raw Editor** and paste the block below. Replace the parts in angle brackets **in Railway only** — never in GitHub or in chat:

```ini
# Connect to the Railway MySQL service over the private network (reference variables)
MYSQLHOST=${{MySQL.MYSQLHOST}}
MYSQLPORT=${{MySQL.MYSQLPORT}}
MYSQLDATABASE=${{MySQL.MYSQLDATABASE}}
MYSQLUSER=${{MySQL.MYSQLUSER}}
MYSQLPASSWORD=${{MySQL.MYSQLPASSWORD}}

APP_ENV=production
# 48 random hex characters — generate on your PC:  E:\xamp\php\php.exe -r "echo bin2hex(random_bytes(24));"
APP_KEY=<random value>

# Your live Vercel address(es): https only, no trailing slash, comma separated
ALLOWED_ORIGINS=https://<your-project>.vercel.app

# One-time secret for creating the first admin (delete it after use)
ADMIN_SETUP_KEY=<a long secret you invent>
```

`${{MySQL.MYSQLHOST}}` is Railway's reference syntax. Railway fills in the real value and keeps it in sync, so the password is never typed out. If your database service has a different name, use that name instead of `MySQL`.

| Variable | Needed? | Notes |
| --- | --- | --- |
| `MYSQL*` references | **Yes** | Or one variable: `MYSQL_URL=${{MySQL.MYSQL_URL}}` |
| `APP_KEY` | **Yes** | Used to anonymise IP addresses in the rate-limit table |
| `ALLOWED_ORIGINS` | **Yes** | Must exactly match the Vercel address in the browser bar |
| `ADMIN_SETUP_KEY` | Once | Remove it after creating the admin |
| `PUBLIC_BASE_URL` | No | Automatic from Railway's domain. Set it only if you use a custom domain, e.g. `https://api.yourdomain.com` |
| `PORT` | **No** | Railway sets it; Apache listens on it automatically |
| `AUTO_MIGRATE` | No | Defaults to `1`. Set `0` to stop creating or upgrading tables at start-up. |
| `SMTP_*`, `MAIL_FROM`, `NOTIFY_EMAIL` | Optional | Email notifications; see `backend/.env.production.example` |

---

## 5. Deploy

1. Go to **`vijay-api` → Settings → Networking → Generate Domain**. Railway shows something like `vijay-api-production-xxxx.up.railway.app`. If it asks for a port, enter the value of `PORT` shown in the deploy logs — usually **8080**.
2. Click **Deploy**, or push to the branch. Watch **Deployments → View logs**. A successful start looks like this:
   ```
   [startup] Preparing database tables…
   Installing tables in 'railway'…
     [ok]   table admins … enquiries … projects … rate_limits
   Migration complete.
   [startup] Starting Apache on port 8080
   ```
3. Railway calls **`/health.php`**. The deployment turns green only when it answers 200, which means the database is connected.

If you see `Database not ready yet (attempt …)`, the backend retries for about 30 seconds. If it keeps failing, check the `MYSQL*` reference variables.

---

## 6. Create the admin account

1. Open **`https://<your-railway-domain>/admin/`**. While no admin exists, it opens the **one-time setup page**.
2. Enter the **ADMIN_SETUP_KEY**, then a username, an email and a strong password (at least 10 characters, letters and numbers).
3. The password is stored only as a bcrypt **hash**, and the setup page **disables itself permanently**.
4. In Railway → Variables, **delete `ADMIN_SETUP_KEY`**. Railway redeploys automatically.

Your local XAMPP admin and enquiries are **not** copied to Railway — it's a separate, empty database. To copy enquiries across, export the `enquiries` table from local phpMyAdmin and import it with a MySQL client, using the **public** connection details in the Railway MySQL service. Never paste those details in chat.

---

## 7. Connect the Vercel website (configuration only — no code change)

1. In **Vercel → your project → Settings → Environment Variables**, set `VITE_API_BASE_URL` = `https://<your-railway-domain>`. Use no trailing slash and no `/api`.
2. Go to **Deployments → ⋯ → Redeploy**. Vite writes the value into the site at build time.

The React code and design stay exactly as they are; only this setting changes.

---

## 8. Test the live backend

Replace `API` with your Railway domain. Run these in PowerShell:

```powershell
$API = "https://<your-railway-domain>"
curl.exe -s "$API/health.php"                       # {"status":"ok","database":"ok",...}
curl.exe -s "$API/api/get-projects.php"             # {"success":true,"count":0,"projects":[]}
curl.exe -s -o NUL -w "%{http_code}`n" "$API/config/config.php"          # 403 (internal file blocked)
curl.exe -s -o NUL -w "%{http_code}`n" "$API/.env"                       # 403
curl.exe -s -o NUL -w "%{http_code}`n" "$API/api/submit-enquiry.php"     # 405 (GET not allowed)
curl.exe -s -i -X OPTIONS -H "Origin: https://<your-project>.vercel.app" "$API/api/submit-enquiry.php" | Select-String "Access-Control-Allow-Origin"
```

The last command must print your Vercel address. If it prints nothing, fix `ALLOWED_ORIGINS`.

**Live contact form:**

1. Open `https://<your-project>.vercel.app/contact`. The button must say **Send enquiry**, not "Send via email".
2. Send a real test. You should see **"Enquiry received"** with a reference number.

**Admin login:**

1. Open `https://<your-railway-domain>/admin/` and log in. The dashboard counts the test enquiry.
2. Change its status, then delete it.
3. Under **Projects**, add a project with an image, open the live `/work` page, and confirm it appears.
4. **Redeploy** the backend and check that the image still loads. This proves the volume works.
5. **Log out**, then open `/admin/dashboard.php`. It must send you back to login.

---

## 9. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Railway still builds Node.js | Root Directory isn't `/backend`, or the wrong branch is selected (section 3.1) |
| Build error about the Dockerfile | Confirm the builder is **Dockerfile** and the Dockerfile path is `Dockerfile` (relative to `/backend`) |
| Health check fails, logs say "Database not ready" | The `MYSQL*` reference variables are missing or misspelled, or the MySQL service isn't running |
| `exec … no such file` or `\r` errors on start | The script has Windows line endings. `.gitattributes` prevents this — re-commit with `git add --renormalize backend` |
| 502 / "Application failed to respond" | Apache isn't on Railway's port. Don't set `PORT` yourself; check the logs show `Starting Apache on port …` |
| Browser: "blocked by CORS policy" | `ALLOWED_ORIGINS` must exactly equal the Vercel address (https, no slash) |
| Admin login loops back to login | Open the admin over **https://**. Make sure `TRUST_PROXY` isn't set to `0`. |
| Uploaded images disappear after a deploy | The volume isn't attached, or it's mounted at the wrong path. It must be `/var/www/html/uploads/projects`. |
| "Setup locked" on `/admin/setup.php` | Add the `ADMIN_SETUP_KEY` variable, wait for the redeploy, and type the key into the form |
| Admins get logged out after each deploy | Expected: sessions live in the container and are reset on redeploy. Just log in again. |

PHP and Apache errors appear in **Railway → Deployments → View logs**.

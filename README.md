# Vijay Associates — Brand Website

The brand website for **Vijay Associates**, a real estate consultancy and property advisory practice founded in 2005 and based in Gorakhpur, Uttar Pradesh.

It presents the company's identity, history and work. It is not a property marketplace, so it has no listings, prices, filters or booking. Visitors who want to buy or sell contact the company directly by phone, WhatsApp, email or the enquiry form.

**Stack:** React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · GSAP 3 (ScrollTrigger, SplitText, DrawSVG, CustomEase) · Framer Motion · Lenis · React Router 7

---

## Quick start

Requires **Node.js 20.19+** (22 LTS recommended).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Starts the development server with hot reload      |
| `npm run build`     | Type-checks, then builds the production site in `dist/` |
| `npm run preview`   | Serves the production build locally (port 4173)    |
| `npm run typecheck` | Runs the type check only                           |

> The cinematic intro plays **once per browser session**. To see it again, open a new tab or run `sessionStorage.clear()` in the console.

---

## 1. Business details and the PHP backend

The real business details are already set as defaults in [`src/config/site.ts`](src/config/site.ts):

| | |
| --- | --- |
| Email | vijayassociates55187@gmail.com → `mailto:vijayassociates55187@gmail.com` |
| Phone | +91 70525 63221 → `tel:+917052563221` |
| WhatsApp | +91 70525 63221 → `https://wa.me/917052563221` |

The office address (**Vijay Bhawan, Shivpur Road, Singhariya, Gorakhpur, Uttar Pradesh, India**) and its Google Map, directions and "View on Google Maps" links are set there too. You can override any of these with environment variables (see `.env.example`).

### The enquiry form and the PHP backend

The contact form sends enquiries to the **PHP + MySQL backend** in [`backend/`](backend). PHP validates them, saves them in the `vijay_associates` database, and shows them in the **admin panel** at `http://localhost/vijay-api/admin/`. The "Our Work" page also lists the projects saved in that admin panel.

- **Development:** the form talks to `http://localhost/vijay-api` (XAMPP) automatically.
- **Production:** set `VITE_API_BASE_URL` to the HTTPS address of your PHP host. Vercel can't run PHP.
- **Without a backend:** the form opens the visitor's email app (or WhatsApp) with the enquiry filled in and asks them to press **Send**. It never claims something was sent when it wasn't.

The full explanation — installation, database, every PHP file, security, tests and deployment — is in **[README_PHP_INTEGRATION.md](README_PHP_INTEGRATION.md)**. Viva practice questions are in **[PHP_VIVA_QUESTIONS.md](PHP_VIVA_QUESTIONS.md)**.

---

## 2. Replace the placeholder content

| What | Where |
| --- | --- |
| Photography (currently illustrative Unsplash images) | [`src/data/media.ts`](src/data/media.ts). Each entry accepts an Unsplash id, a file in `/public/images/…`, or any URL. Image sizes and lazy loading are handled automatically. |
| Gorakhpur project: name, status, facts, highlights, address, map, gallery | [`src/data/project.ts`](src/data/project.ts). Any field left empty shows **"To be announced"**. Nothing about the project has been made up. |
| Timeline (only **2005** is a confirmed date) | `milestones` in [`src/data/content.ts`](src/data/content.ts). Add a `year` to a chapter to replace its Roman numeral. |
| Projects on "Our Work" | Added in the PHP admin panel → **Projects**. Until there are any, the page shows a "portfolio being curated" message. |
| Philosophy, disciplines, approach, services | [`src/data/content.ts`](src/data/content.ts) |
| Statistics | `achievements` in [`src/config/site.ts`](src/config/site.ts). Years of experience is worked out from 2005 automatically. |

---

## 3. Deploy

The site is a static single-page app. Run `npm run build` and upload the `dist/` folder. Every route has to fall back to `index.html`, and that is already set up for the common hosts:

- **Vercel:** import the repository. The framework is detected as Vite, and [`vercel.json`](vercel.json) handles the fallback and long-term caching of assets.
- **Netlify:** build command `npm run build`, publish directory `dist`. [`public/_redirects`](public/_redirects) handles the fallback.
- **Cloudflare Pages:** build command `npm run build`, output directory `dist`. It handles single-page apps automatically.
- **Apache / cPanel:** upload `dist/` and add an `.htaccess` file with `FallbackResource /index.html`.
- **Nginx:** add `try_files $uri /index.html;`.

Set the `VITE_*` variables in the host's environment settings **before** building. Vite writes them into the site at build time.

---

## Brand identity

The **VA monogram, "The Shared Line"**, is a single ligature. In a high-contrast serif, strokes that fall to the right are thick and strokes that rise to the right are hairlines. That makes the V's thin right arm and the A's thin left leg the very same stroke: two letters joined by one shared line. There are no house, roof, key or pin symbols.

- Logo files are in [`public/brand/`](public/brand): primary, dark-background, light-background, horizontal lockups, monogram-only marks, and an app icon.
- [`public/favicon.svg`](public/favicon.svg) is drawn with heavier hairlines so it stays legible at 16 px.
- The **`/brand`** page shows every version with download links, plus the colour palette and typefaces.
- All logo files are generated from the geometry in [`src/lib/monogram.ts`](src/lib/monogram.ts). The wordmark is converted to outlines, so the files don't depend on installed fonts. To regenerate them after a change, run `node scripts/generate-brand.ts`.

**Typography:** Cormorant Garamond for display text, Manrope for body text. Both are bundled with the site, so no Google Fonts request is made.
**Colour:** the tokens are in [`src/styles/index.css`](src/styles/index.css). Rose gold `#C98975` is the accent in dark mode and deep copper `#9D6253` in light mode, chosen so small text stays readable.

---

## Motion system

| Moment | Technique |
| --- | --- |
| Intro (once per session) | Faint guide lines are drawn, then the V's thick downstroke, then its hairline upstroke. The A slides in and locks onto the shared hairline. Then a rose-gold shine, the wordmark, "Established 2005", and a two-layer curtain lifts away |
| Hero | The frame opens like an aperture, the photo settles from a push-in, and the headline lines rise from behind masks. On scroll the layers separate and the image shifts with the pointer |
| Brand introduction | The statement brightens word by word as you scroll; three photos move at different depths |
| Achievements | Numbers rise from masks and count up while the column rules draw downward |
| Philosophy | Pinned section with snap points: each principle wipes in a new photo and its title lights up |
| Selected work | Horizontal scrolling strip driven by vertical scroll, with photos drifting inside their frames. On touch screens it becomes a native swipe strip |
| Presence | Map in a surveyor's style, drawn from real coordinates; route lines draw outward from Gorakhpur |
| Signature project | A small window grows to full screen while the words "A New / Chapter" slide apart like doors |
| Contact invitation | A marquee that speeds up and reverses with your scroll, and a large magnetic button |
| Footer | The page lifts away to reveal the footer underneath; the large wordmark rises letter by letter |
| Site-wide | Lenis smooth scrolling (desktop wheel only), a custom cursor with labels, magnetic buttons, curtain page transitions, a circular theme-change reveal (View Transitions API), and a menu that opens like a curtain with image previews |

**Accessibility and performance:** every scroll animation is set up through `gsap.matchMedia()` and cleaned up when you leave the page. With **`prefers-reduced-motion`**, smooth scrolling, pinning, the cursor, the curtains and the text reveals are all turned off and content shows immediately. The custom cursor appears only with a mouse. Pinned and horizontal sections become simple vertical layouts on phones and tablets. Images are lazy-loaded and responsive (WebP/AVIF from the image service). Secondary pages are split into their own files and prefetched while the browser is idle. The site also includes a skip link, visible focus styles, a keyboard focus trap in the menu, and lightboxes that close with Esc and move with the arrow keys.

---

## Project structure

```
src/
  config/site.ts          business details, statistics, presence, navigation
  data/                   media library, editorial content, Gorakhpur project
  lib/                    gsap setup, monogram geometry, contact link builders
  providers/              theme, Lenis smooth scroll, app state (intro, menu, header)
  hooks/                  media-query hooks (reduced motion, fine pointer, desktop)
  components/
    brand/                Monogram, Logo
    loader/               IntroLoader
    cursor/               Cursor
    layout/               Header, MenuOverlay, Footer, PageShell (page transitions)
    ui/                   Button, Magnetic, Reveal, Counter, Marquee, Img, ThemeToggle…
    home/                 homepage sections
    sections/             shared sections (Achievements, Presence, ContactInvite, CtaBanner)
    forms/                EnquiryForm
  pages/                  Home, About, Work, Project (Gorakhpur), Contact, Brand, NotFound
scripts/generate-brand.ts regenerates /public/brand SVGs
```

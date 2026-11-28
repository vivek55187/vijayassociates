/**
 * ─────────────────────────────────────────────────────────────
 *  BUSINESS CONFIGURATION — the single source of truth.
 * ─────────────────────────────────────────────────────────────
 *  Every contact detail on the website is read from here.
 *  Nothing has been invented: fields left empty render as
 *  clearly-marked placeholders and their buttons stay inactive
 *  until a real value is supplied.
 *
 *  Two ways to configure:
 *   1. Environment variables (recommended for deployment) —
 *      copy `.env.example` to `.env` and fill in the values.
 *   2. Edit the fallback (second argument) of `env()` below.
 */

const vars = import.meta.env as Record<string, string | undefined>
const env = (key: string, fallback = '') => (vars[key] ?? '').trim() || fallback

/** Official office address (confirmed by the business). */
const OFFICE_ADDRESS = ['Vijay Bhawan', 'Shivpur Road, Singhariya', 'Gorakhpur, Uttar Pradesh, India']
/**
 * What Google Maps searches for. "Vijay Bhawan" is shown on the page but left
 * out of the map query: Google has no listing for this building and matches the
 * name to a different "Vijay Bhawan" in Jaunpur district. The street + locality
 * resolves correctly to Shivpur Road, Gorakhpur. For an exact pin, create a
 * Google Business Profile and set VITE_MAP_EMBED_URL / VITE_MAP_LINK from it.
 */
const MAP_QUERY = encodeURIComponent('Shivpur Road, Singhariya, Gorakhpur, Uttar Pradesh, India')

export const site = {
  name: 'Vijay Associates',
  monogram: 'VA',
  established: 2005,
  tagline: 'Where Vision Meets Value.',
  description:
    'Vijay Associates is a real estate consultancy and property advisory practice, established in 2005 and headquartered in Gorakhpur, Uttar Pradesh.',
  headquarters: { city: 'Gorakhpur', region: 'Uttar Pradesh', country: 'India', lat: 26.7606, lng: 83.3732 },

  /** Public URL of the deployed site, e.g. https://www.example.com */
  url: env('VITE_SITE_URL'),

  /**
   * PHP backend (XAMPP locally). In development it defaults to the local
   * XAMPP address; in production it MUST be set to the live HTTPS backend
   * with VITE_API_BASE_URL — it is never "localhost" on the live site.
   * When empty, the enquiry form falls back to email / WhatsApp hand-off.
   */
  api: {
    baseUrl: env('VITE_API_BASE_URL', import.meta.env.DEV ? 'http://localhost/vijay-api' : '').replace(/\/+$/, ''),
  },

  contact: {
    /** Official business email */
    email: env('VITE_CONTACT_EMAIL', 'vijayassociates55187@gmail.com'),
    /** Business phone in international format */
    phone: env('VITE_CONTACT_PHONE', '+91 70525 63221'),
    /** WhatsApp number with country code, digits only */
    whatsapp: env('VITE_WHATSAPP_NUMBER', '917052563221'),
    /** Pre-filled WhatsApp greeting */
    whatsappGreeting: env(
      'VITE_WHATSAPP_GREETING',
      'Hello Vijay Associates, I would like to discuss a property requirement.',
    ),
  },

  office: {
    /** Address lines separated by "|" */
    address: env('VITE_OFFICE_ADDRESS', OFFICE_ADDRESS.join('|')),
    /** e.g. "Monday – Saturday, 10:00 – 19:00" (left empty until confirmed) */
    hours: env('VITE_OFFICE_HOURS'),
    /** Google Maps embed — built from the official address, no API key needed */
    mapEmbedUrl: env('VITE_MAP_EMBED_URL', `https://maps.google.com/maps?q=${MAP_QUERY}&hl=en&z=16&output=embed`),
    /** Opens the office in Google Maps */
    mapLink: env('VITE_MAP_LINK', `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`),
    /** Opens Google Maps directions to the office */
    directionsLink: env('VITE_MAP_DIRECTIONS_LINK', `https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`),
  },

  forms: {
    /**
     * Optional JSON endpoint that receives enquiries (Formspree, Web3Forms,
     * Getform, or your own API). Without it, the form hands the enquiry to the
     * visitor's email app (or WhatsApp) — it never pretends to have sent it.
     */
    endpoint: env('VITE_FORM_ENDPOINT'),
    /** Extra static fields some providers need, e.g. Web3Forms access_key — "key=value|key2=value2" */
    extraFields: env('VITE_FORM_EXTRA_FIELDS'),
  },

  social: {
    instagram: env('VITE_SOCIAL_INSTAGRAM'),
    linkedin: env('VITE_SOCIAL_LINKEDIN'),
    facebook: env('VITE_SOCIAL_FACEBOOK'),
    youtube: env('VITE_SOCIAL_YOUTUBE'),
  },
} as const

/** Years of practice, computed so the figure never goes stale. */
export const yearsOfPractice = Math.max(21, new Date().getFullYear() - site.established)

export const achievements = [
  { value: yearsOfPractice, suffix: '+', label: 'Years of experience', note: `In practice since ${site.established}` },
  { value: 1000, suffix: '+', label: 'Successful property deals', note: 'Closed with clarity and care' },
  { value: 500, suffix: '+', label: 'Properties advised & settled', note: 'Consultancy and settlements' },
] as const

export const presence = [
  { city: 'Gorakhpur', region: 'Uttar Pradesh', lat: 26.7606, lng: 83.3732, hq: true },
  { city: 'Lucknow', region: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { city: 'Delhi', region: 'National Capital Region', lat: 28.6139, lng: 77.209 },
  { city: 'Hyderabad', region: 'Telangana', lat: 17.385, lng: 78.4867 },
  { city: 'Mumbai', region: 'Maharashtra', lat: 19.076, lng: 72.8777 },
] as const

export const nav = [
  { to: '/', label: 'Home', index: '00' },
  { to: '/about', label: 'About', index: '01' },
  { to: '/work', label: 'Our Work', index: '02' },
  { to: '/gorakhpur', label: 'Gorakhpur Project', index: '03' },
  { to: '/contact', label: 'Contact', index: '04' },
] as const

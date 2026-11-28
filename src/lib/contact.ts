import { site } from '@/config/site'

/** Builders for every contact action. Each returns null until configured. */

const digits = (s: string) => s.replace(/\D/g, '')

/** "+917052563221" / "7052563221" → "+91 70525 63221" (other formats are returned unchanged). */
export function formatIndianNumber(value: string) {
  let d = digits(value)
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : value
}

export const contactLinks = {
  tel(): string | null {
    const p = site.contact.phone
    if (!p) return null
    const clean = p.trim().startsWith('+') ? `+${digits(p)}` : digits(p)
    return `tel:${clean}`
  },

  mail(subject?: string, body?: string): string | null {
    const e = site.contact.email
    if (!e) return null
    const q = new URLSearchParams()
    if (subject) q.set('subject', subject)
    if (body) q.set('body', body)
    // URLSearchParams encodes spaces as "+", which some mail clients show literally
    const qs = q.toString().replace(/\+/g, '%20')
    return `mailto:${e}${qs ? `?${qs}` : ''}`
  },

  whatsapp(text: string = site.contact.whatsappGreeting): string | null {
    const n = digits(site.contact.whatsapp)
    if (!n) return null
    return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`
  },
}

export const contactDisplay = {
  phone: () => (site.contact.phone ? formatIndianNumber(site.contact.phone) : null),
  email: () => site.contact.email || null,
  whatsapp: () => {
    const n = digits(site.contact.whatsapp)
    return n ? formatIndianNumber(n) : null
  },
  address: () => (site.office.address ? site.office.address.split('|').map((l) => l.trim()) : null),
}

export const isConfigured = {
  phone: () => Boolean(site.contact.phone),
  email: () => Boolean(site.contact.email),
  whatsapp: () => Boolean(digits(site.contact.whatsapp)),
  address: () => Boolean(site.office.address),
  map: () => Boolean(site.office.mapEmbedUrl),
  form: () => Boolean(site.forms.endpoint),
  api: () => Boolean(site.api.baseUrl),
}

if (import.meta.env.DEV) {
  const missing = Object.entries(isConfigured)
    .filter(([, fn]) => !fn())
    .map(([k]) => k)
  if (missing.length) {
    console.info(
      `%cVijay Associates — business details not configured yet: ${missing.join(', ')}.\nAdd them in .env (see .env.example) or src/config/site.ts.`,
      'color:#C98975',
    )
  }
}

import { presence, site } from '@/config/site'

/** schema.org data built only from configured, verified details. */
export function StructuredData() {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: site.name,
    description: site.description,
    foundingDate: String(site.established),
    areaServed: presence.map((p) => ({ '@type': 'City', name: p.city })),
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.headquarters.city,
      addressRegion: site.headquarters.region,
      addressCountry: 'IN',
      ...(site.office.address ? { streetAddress: site.office.address.split('|').join(', ') } : {}),
    },
  }
  if (site.url) data.url = site.url
  if (site.contact.email) data.email = site.contact.email
  if (site.contact.phone) data.telephone = site.contact.phone
  const sameAs = Object.values(site.social).filter(Boolean)
  if (sameAs.length) data.sameAs = sameAs

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

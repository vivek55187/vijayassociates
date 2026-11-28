/**
 * Image library.
 *
 * All photography is ILLUSTRATIVE placeholder imagery (Unsplash, served
 * through its image CDN with automatic WebP/AVIF and responsive widths).
 * Replace each `src` with the company's own photography when available:
 *   - an Unsplash photo id   → 'photo-1600585154526-990dced4db0d'
 *   - a local file in /public → '/images/office.jpg'
 *   - any absolute URL        → 'https://cdn.example.com/a.jpg'
 */

export type Media = { src: string; alt: string; /** focal point for object-position */ focus?: string }

const m = (src: string, alt: string, focus?: string): Media => ({ src, alt, focus })

export const media = {
  heroFacade: m('photo-1600585154526-990dced4db0d', 'A contemporary residence at dusk, its facade lit warmly from within', '30% 62%'),
  duskResidence: m('photo-1600585154340-be6161a56a0c', 'A modern home at twilight framed by a mature tree', '50% 55%'),
  towersMono: m('photo-1511818966892-d7d671e672a2', 'Looking up between high-rise towers in monochrome'),
  whiteGeometry: m('photo-1487958449943-2429e8be8625', 'Angular white architecture against a pale sky'),
  whiteFacade: m('photo-1479839672679-a46483c0e7c8', 'Stacked white balconies of a contemporary facade'),
  mistTower: m('photo-1496307653780-42ee777d4833', 'A glass tower dissolving into morning mist'),
  amberGlass: m('photo-1431576901776-e539bd916ba2', 'Amber light reflected between glass towers'),
  villaPool: m('photo-1613490493576-7fde63acd811', 'A white villa with a long reflecting pool'),
  modernHome: m('photo-1600047509807-ba8f99d2cdde', 'A modern home with timber cladding and a lawn'),
  whiteHouse: m('photo-1600596542815-ffad4c1539a9', 'A white contemporary house with a pool terrace'),
  apartments: m('photo-1545324418-cc1a3fa10c00', 'Residential apartment block with balconies'),
  apartmentsTwo: m('photo-1460317442991-0ec209397118', 'Apartment balconies in afternoon light'),
  landSunset: m('photo-1500382017468-9049fed747ef', 'Open land at golden hour', '50% 70%'),
  landGreen: m('photo-1560493676-04071c5f467b', 'Cultivated land stretching to the horizon'),
  blueprint: m('photo-1503387762-592deb58ef4e', 'Architectural drawings being studied on a desk'),
  construction: m('photo-1541888946425-d81bb19240f5', 'A development site seen from above'),
  builders: m('photo-1504307651254-35680f356dfd', 'A construction team reviewing work on site'),
  interiorLiving: m('photo-1600607687939-ce8a6c25118c', 'A calm, light-filled living room'),
  interiorStair: m('photo-1600573472550-8090b5e0745e', 'A double-height interior with a sculptural staircase'),
  interiorWarm: m('photo-1600210492486-724fe5c67fb0', 'A warm, minimal living space'),
  timberHome: m('photo-1600566753190-17f0baa2a6c3', 'A contemporary home exterior with timber details'),
  office: m('photo-1497366216548-37526070297c', 'A quiet, modern meeting space'),
} satisfies Record<string, Media>

export type MediaKey = keyof typeof media

const WIDTHS = [480, 768, 1080, 1440, 1920, 2560]

const isUnsplash = (src: string) => src.startsWith('photo-')

export function imageUrl(src: string, width = 1440, quality = 72) {
  if (isUnsplash(src)) {
    return `https://images.unsplash.com/${src}?auto=format&fit=crop&w=${width}&q=${quality}`
  }
  return src
}

export function imageSrcSet(src: string, max = 2560) {
  if (!isUnsplash(src)) return undefined
  return WIDTHS.filter((w) => w <= max)
    .map((w) => `${imageUrl(src, w)} ${w}w`)
    .join(', ')
}

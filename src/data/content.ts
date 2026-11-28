import type { MediaKey } from './media'

/* ─────────────────────────────────────────────────────────────
   Editorial content. Brand voice and descriptions of the
   practice only — no invented figures, clients, dates or deals.
   Items marked PLACEHOLDER are waiting for verified material.
   ───────────────────────────────────────────────────────────── */

export const philosophy: { title: string; body: string; image: MediaKey }[] = [
  {
    title: 'Insight before advice.',
    body: 'Every recommendation begins with understanding — of the land, the market, the paperwork and, above all, the people at the table.',
    image: 'blueprint',
  },
  {
    title: 'Integrity in every transaction.',
    body: 'A deal is only as good as the trust it leaves behind. Transparency is not our policy; it is simply how we practise.',
    image: 'whiteFacade',
  },
  {
    title: 'Relationships beyond the deal.',
    body: 'We measure our work not by a single closing, but by relationships that continue long after the papers are signed.',
    image: 'interiorLiving',
  },
  {
    title: 'Value that endures.',
    body: 'We look past the moment to the decades ahead — advising on property that holds its worth, and its meaning.',
    image: 'duskResidence',
  },
]

export type Discipline = {
  slug: string
  index: string
  title: string
  kicker: string
  summary: string
  scope: string[]
  image: MediaKey
  detail: MediaKey
}

export const disciplines: Discipline[] = [
  {
    slug: 'land',
    index: '01',
    title: 'Land Consultancy',
    kicker: 'Transactions & due diligence',
    summary:
      'Guiding the purchase and sale of land with close attention to title, boundaries, documentation and long-term potential — so that every acre is understood before it changes hands.',
    scope: ['Land buying & selling advisory', 'Title and documentation review', 'Valuation guidance', 'Negotiation & settlement'],
    image: 'landSunset',
    detail: 'landGreen',
  },
  {
    slug: 'residential',
    index: '02',
    title: 'Residential Advisory',
    kicker: 'Homes & apartments',
    summary:
      'Helping families and individuals buy and sell homes and apartments with clarity at every step — from the first viewing to the final handover.',
    scope: ['Home & apartment buying', 'Property selling advisory', 'Shortlisting & site visits', 'Transaction support'],
    image: 'villaPool',
    detail: 'interiorStair',
  },
  {
    slug: 'builders',
    index: '03',
    title: 'Builder Collaborations',
    kicker: 'Developer partnerships',
    summary:
      'Working alongside property developers and builders to position residential projects thoughtfully and connect them with the right buyers.',
    scope: ['Project positioning', 'Buyer advisory for developers', 'Market feedback', 'Long-term partnerships'],
    image: 'apartments',
    detail: 'builders',
  },
  {
    slug: 'development',
    index: '04',
    title: 'Development Advisory',
    kicker: 'From parcel to project',
    summary:
      'Advising landowners and developers on development potential, collaborations and the considered path from an open parcel to a built address.',
    scope: ['Development feasibility guidance', 'Landowner–developer collaborations', 'Site assessment', 'Stakeholder coordination'],
    image: 'construction',
    detail: 'blueprint',
  },
  {
    slug: 'settlements',
    index: '05',
    title: 'Consultancy & Settlements',
    kicker: 'Across 500+ properties',
    summary:
      'Structured consultancy and settlements across more than five hundred properties — bringing calm, clarity and fair resolution to complex property matters.',
    scope: ['Property consultancy', 'Settlement facilitation', 'Documentation coordination', 'Advisory for families & investors'],
    image: 'whiteGeometry',
    detail: 'office',
  },
]

/**
 * Journey since 2005. Only 2005 is a verified year; add the verified year to
 * each chapter (`year`) when available — chapters without one show their
 * chapter numeral instead.
 */
export const milestones: { year?: string; numeral: string; title: string; body: string; image: MediaKey }[] = [
  {
    year: '2005',
    numeral: 'I',
    title: 'The first conversation',
    body: 'Vijay Associates is founded in Gorakhpur, Uttar Pradesh — a real estate consultancy built on personal trust and local knowledge.',
    image: 'blueprint',
  },
  {
    numeral: 'II',
    title: 'Deepening roots',
    body: 'The practice grows across Gorakhpur — advising on homes, apartments and land, and earning the confidence of families and landowners.',
    image: 'landSunset',
  },
  {
    numeral: 'III',
    title: 'Building together',
    body: 'Collaborations with property developers and builders broaden the scale and ambition of our work.',
    image: 'builders',
  },
  {
    numeral: 'IV',
    title: 'Beyond Gorakhpur',
    body: 'Our presence extends to Lucknow, Delhi, Hyderabad, Mumbai and other major Indian cities.',
    image: 'towersMono',
  },
  {
    numeral: 'V',
    title: 'A thousand handshakes',
    body: 'More than 1,000 successful property deals, and consultancy and settlements across 500+ properties.',
    image: 'interiorWarm',
  },
  {
    year: 'Today',
    numeral: 'VI',
    title: 'A new chapter at home',
    body: 'Returning to where it all began — with a signature new project in Gorakhpur.',
    image: 'duskResidence',
  },
]

export const approach: { title: string; body: string }[] = [
  {
    title: 'Listen',
    body: 'We begin with your intentions — the needs, the timeline, the family or business behind the decision.',
  },
  {
    title: 'Understand',
    body: 'We study the property, the locality and the documentation with the patience that due diligence deserves.',
  },
  {
    title: 'Advise',
    body: 'Clear, candid counsel on value, risk and opportunity — so that every choice is an informed one.',
  },
  {
    title: 'Negotiate & settle',
    body: 'We represent your interests with discretion and see every transaction through to a fair, complete settlement.',
  },
  {
    title: 'Remain',
    body: 'The relationship does not end at registration. We remain a trusted counsel for the decisions that follow.',
  },
]

export const services = [
  'Property buying advisory',
  'Property selling advisory',
  'Land transactions',
  'Residential properties',
  'Apartments',
  'Developer & builder collaborations',
  'Consultancy & settlements',
]

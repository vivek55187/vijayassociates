import type { MediaKey } from './media'

/**
 * ─────────────────────────────────────────────────────────────
 *  SIGNATURE PROJECT — GORAKHPUR
 * ─────────────────────────────────────────────────────────────
 *  Every field below is an EDITABLE PLACEHOLDER. No project name,
 *  specification, price, amenity, approval or address has been
 *  invented. Empty strings render as "to be announced" states.
 */
export const signatureProject = {
  /** Official project name once announced (shown instead of the working title). */
  name: '',
  /** Working title used until the official name is announced. */
  workingTitle: 'The Gorakhpur Project',
  city: 'Gorakhpur',
  region: 'Uttar Pradesh',
  /** e.g. "Launching 2027", "Now open for enquiries" */
  status: 'Unveiling soon',

  intro: {
    heading: 'A new chapter, where it all began.',
    body: [
      'Gorakhpur is where Vijay Associates began in 2005. Our new project returns to the city that shaped us — carrying two decades of experience into a development of our own.',
      'Project details are being finalised. Register your interest to receive the official presentation as soon as verified information is released.',
    ],
  },

  /** Key facts strip. Leave `value` empty to show "To be announced". */
  facts: [
    { label: 'Location', value: 'Gorakhpur, Uttar Pradesh' },
    { label: 'Presented by', value: 'Vijay Associates' },
    { label: 'Typology', value: '' },
    { label: 'Status', value: '' },
  ],

  /** Development highlights. Add verified details to `body`. */
  highlights: [
    { title: 'Architecture & Design', body: '' },
    { title: 'Location & Connectivity', body: '' },
    { title: 'Approvals & Compliance', body: '' },
    { title: 'Amenities & Specifications', body: '' },
  ],

  location: {
    /** Full site address once verified. */
    address: '',
    /** Google Maps embed URL for the project site. */
    mapEmbedUrl: '',
    /** Notes such as nearby landmarks — verified only. */
    notes: [] as string[],
  },

  /** Gallery images (illustrative until project renders are supplied). */
  gallery: [
    { image: 'duskResidence', caption: 'Architecture' },
    { image: 'interiorStair', caption: 'Interiors' },
    { image: 'whiteHouse', caption: 'Exteriors' },
    { image: 'interiorLiving', caption: 'Living spaces' },
    { image: 'villaPool', caption: 'Landscape' },
    { image: 'timberHome', caption: 'Materials' },
  ] as { image: MediaKey; caption: string }[],

  hero: 'duskResidence' as MediaKey,
}

export const projectTitle = signatureProject.name || signatureProject.workingTitle

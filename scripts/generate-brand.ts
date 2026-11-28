/**
 * Generates the static brand files in /public from the monogram geometry.
 * The wordmark is converted to outlines (Cormorant Garamond) so the SVGs render
 * identically everywhere, without depending on an installed font.
 *
 *   node scripts/generate-brand.ts
 */
import fs from 'node:fs'
import path from 'node:path'
import opentype from 'opentype.js'
import { monogramGeometry } from '../src/lib/monogram.ts'

const root = path.resolve(import.meta.dirname, '..')
const out = (p: string) => path.join(root, 'public', p)
const fontFile = (w: number) =>
  path.join(root, `node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-${w}-normal.woff`)

const load = (w: number) => {
  const buf = fs.readFileSync(fontFile(w))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
const serif500 = load(500)
const serif600 = load(600)

const fmt = (n: number) => Math.round(n * 100) / 100

/** Lay out a tracked string as outlined path data. Returns path + width. */
function setType(font: opentype.Font, text: string, size: number, trackingEm: number, lining = false) {
  const scale = size / font.unitsPerEm
  let x = 0
  const parts: string[] = []
  const chars = [...text]
  chars.forEach((ch, i) => {
    const lf = lining && /[0-9]/.test(ch) ? font.glyphs.get((font as any).nameToGlyphIndex?.(['zero','one','two','three','four','five','six','seven','eight','nine'][+ch] + '.lf') ?? -1) : null
    const g = lf ?? font.charToGlyph(ch)
    const p = g.getPath(x, 0, size)
    // Serialise commands ourselves — opentype's own number formatter emits NaN
    // for some coordinates.
    const n = (v: number) => String(fmt(v))
    const d = (p.commands as any[])
      .map((c) => {
        switch (c.type) {
          case 'M':
          case 'L':
            return `${c.type}${n(c.x)} ${n(c.y)}`
          case 'Q':
            return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
          case 'C':
            return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
          case 'Z':
            return 'Z'
          default:
            return ''
        }
      })
      .join('')
    if (d) parts.push(d)
    x += (g.advanceWidth ?? 0) * scale
    if (i < chars.length - 1) x += trackingEm * size
  })
  return { d: parts.join(''), width: x }
}

const PALETTE = {
  charcoal: '#171817',
  ivory: '#F3EFE8',
  rose: '#C98975',
  roseLight: '#E2B4A2',
  roseDeep: '#A8705F',
  copper: '#9D6253',
  copperDeep: '#7E4D41',
  text: '#242321',
}

const g = monogramGeometry()
const gFav = monogramGeometry({ thick: 19, hair: 7.5, serif: 5.5, bar: 6.5, overhang: 7 })

function markShapes(geo = g, fill: string) {
  const { body, bar, serifTop, serifFoot } = geo
  return [
    `<path d="${body}" fill="${fill}"/>`,
    `<rect x="${bar.x}" y="${bar.y}" width="${bar.w}" height="${bar.h}" fill="${fill}"/>`,
    `<rect x="${serifTop.x}" y="${serifTop.y}" width="${serifTop.w}" height="${serifTop.h}" fill="${fill}"/>`,
    `<rect x="${serifFoot.x}" y="${serifFoot.y}" width="${serifFoot.w}" height="${serifFoot.h}" fill="${fill}"/>`,
  ].join('')
}

const roseGradient = (id: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PALETTE.roseLight}"/><stop offset=".48" stop-color="${PALETTE.rose}"/><stop offset="1" stop-color="${PALETTE.roseDeep}"/></linearGradient>`
const copperGradient = (id: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B27666"/><stop offset=".5" stop-color="${PALETTE.copper}"/><stop offset="1" stop-color="${PALETTE.copperDeep}"/></linearGradient>`

function svg(w: number, h: number, inner: string, title: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fmt(w)} ${fmt(h)}" width="${fmt(w)}" height="${fmt(h)}" role="img" aria-label="${title}"><title>${title}</title>${inner}</svg>\n`
}

/** Placed monogram (scaled + positioned so its box starts at x,y). */
function placeMark(x: number, y: number, height: number, fill: string, geo = g) {
  const s = height / geo.box.height
  return `<g transform="translate(${fmt(x - geo.box.minX * s)} ${fmt(y - geo.box.minY * s)}) scale(${fmt(s * 1000) / 1000})">${markShapes(geo, fill)}</g>`
}

/** Centered lockup: monogram, wordmark, established line. */
function lockup(opts: { bg?: string; markFill: string; defs: string; word: string; sub: string; rule: string }) {
  const word = setType(serif500, 'VIJAY ASSOCIATES', 40, 0.3)
  const est = setType(serif600, 'ESTABLISHED 2005', 13, 0.5, true)
  const padX = 72
  const W = Math.max(word.width + padX * 2, 560)
  const markH = 132
  const markW = (g.box.width / g.box.height) * markH
  const top = 64
  const wordY = top + markH + 80
  const estY = wordY + 46
  const H = estY + 64
  const ruleLen = 46
  const ruleGap = 18
  const estX = (W - est.width) / 2
  const inner = [
    `<defs>${opts.defs}</defs>`,
    opts.bg ? `<rect width="100%" height="100%" fill="${opts.bg}"/>` : '',
    placeMark((W - markW) / 2, top, markH, opts.markFill),
    `<path transform="translate(${fmt((W - word.width) / 2)} ${wordY})" d="${word.d}" fill="${opts.word}"/>`,
    `<rect x="${fmt(estX - ruleGap - ruleLen)}" y="${estY - 4.5}" width="${ruleLen}" height="1" fill="${opts.rule}"/>`,
    `<rect x="${fmt(estX + est.width + ruleGap)}" y="${estY - 4.5}" width="${ruleLen}" height="1" fill="${opts.rule}"/>`,
    `<path transform="translate(${fmt(estX)} ${estY})" d="${est.d}" fill="${opts.sub}"/>`,
  ].join('')
  return { W, H, inner }
}

/** Horizontal lockup for headers / letterheads. */
function horizontal(opts: { markFill: string; defs: string; word: string; sub: string }) {
  const word = setType(serif500, 'VIJAY ASSOCIATES', 30, 0.26)
  const est = setType(serif600, 'EST. 2005 · GORAKHPUR', 10.5, 0.42, true)
  const markH = 64
  const markW = (g.box.width / g.box.height) * markH
  const gap = 30
  const x = 8 + markW + gap
  const W = x + Math.max(word.width, est.width) + 8
  const H = markH + 16
  const inner = [
    `<defs>${opts.defs}</defs>`,
    placeMark(8, 8, markH, opts.markFill),
    `<rect x="${fmt(8 + markW + gap / 2)}" y="10" width="0.8" height="${markH - 4}" fill="${opts.sub}" opacity=".5"/>`,
    `<path transform="translate(${fmt(x)} 46)" d="${word.d}" fill="${opts.word}"/>`,
    `<path transform="translate(${fmt(x)} 66)" d="${est.d}" fill="${opts.sub}"/>`,
  ].join('')
  return { W, H, inner }
}

fs.mkdirSync(out('brand'), { recursive: true })
const write = (p: string, data: string) => {
  fs.writeFileSync(out(p), data)
  console.log('wrote', p, `${(data.length / 1024).toFixed(1)}kb`)
}

// 1. Primary logo — rose gold monogram + ivory wordmark on charcoal
{
  const l = lockup({ bg: PALETTE.charcoal, markFill: 'url(#rg)', defs: roseGradient('rg'), word: PALETTE.ivory, sub: PALETTE.rose, rule: PALETTE.rose })
  write('brand/va-logo-primary.svg', svg(l.W, l.H, l.inner, 'Vijay Associates — primary logo'))
}
// 2. Dark-background version (transparent, for use on dark surfaces)
{
  const l = lockup({ markFill: 'url(#rg)', defs: roseGradient('rg'), word: PALETTE.ivory, sub: '#D9C2A5', rule: PALETTE.rose })
  write('brand/va-logo-on-dark.svg', svg(l.W, l.H, l.inner, 'Vijay Associates — logo for dark backgrounds'))
  const h = horizontal({ markFill: 'url(#rg)', defs: roseGradient('rg'), word: PALETTE.ivory, sub: '#D9C2A5' })
  write('brand/va-logo-horizontal-on-dark.svg', svg(h.W, h.H, h.inner, 'Vijay Associates — horizontal logo for dark backgrounds'))
}
// 3. Light-background version (transparent, for use on light surfaces)
{
  const l = lockup({ markFill: 'url(#cg)', defs: copperGradient('cg'), word: PALETTE.text, sub: PALETTE.copper, rule: PALETTE.copper })
  write('brand/va-logo-on-light.svg', svg(l.W, l.H, l.inner, 'Vijay Associates — logo for light backgrounds'))
  const h = horizontal({ markFill: 'url(#cg)', defs: copperGradient('cg'), word: PALETTE.text, sub: PALETTE.copper })
  write('brand/va-logo-horizontal-on-light.svg', svg(h.W, h.H, h.inner, 'Vijay Associates — horizontal logo for light backgrounds'))
}
// Monogram-only marks
{
  const pad = 14
  const W = g.box.width + pad * 2
  const H = g.box.height + pad * 2
  write('brand/va-monogram-rose.svg', svg(W, H, `<defs>${roseGradient('rg')}</defs>${placeMark(pad, pad, g.box.height, 'url(#rg)')}`, 'VA monogram'))
  write('brand/va-monogram-copper.svg', svg(W, H, `<defs>${copperGradient('cg')}</defs>${placeMark(pad, pad, g.box.height, 'url(#cg)')}`, 'VA monogram'))
  write('brand/va-monogram-ivory.svg', svg(W, H, placeMark(pad, pad, g.box.height, PALETTE.ivory), 'VA monogram'))
  write('brand/va-monogram-charcoal.svg', svg(W, H, placeMark(pad, pad, g.box.height, PALETTE.charcoal), 'VA monogram'))
}
// 4. Favicon — heavier hairlines so the mark survives at 16px
{
  const S = 64
  const markH = 30
  const markW = (gFav.box.width / gFav.box.height) * markH
  const inner = `<defs>${roseGradient('rg')}</defs><rect width="64" height="64" rx="12" fill="${PALETTE.charcoal}"/>${placeMark((S - markW) / 2, (S - markH) / 2, markH, 'url(#rg)', gFav)}`
  write('favicon.svg', svg(S, S, inner, 'VA'))
  const touch = `<defs>${roseGradient('rg')}</defs><rect width="180" height="180" fill="${PALETTE.charcoal}"/>${placeMark((180 - (gFav.box.width / gFav.box.height) * 78) / 2, 51, 78, 'url(#rg)', gFav)}`
  write('brand/va-app-icon.svg', svg(180, 180, touch, 'VA'))
}

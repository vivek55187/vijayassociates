/**
 * VA monogram geometry.
 *
 * Concept — "The Shared Line":
 * The V and the A are drawn as one continuous ligature (\/\). Following
 * classical high-contrast serif logic, strokes that fall to the right (\) are
 * heavy and strokes that rise to the right (/) are hairlines. That makes the
 * V's thin right arm and the A's thin left leg the very same stroke — the
 * two letters literally share one line, the way a consultant connects two
 * parties. A hairline crossbar completes the A; unbracketed hairline serifs
 * sit on the cap line and the baseline like an architectural datum.
 *
 * Kept free of TypeScript-only runtime syntax so `scripts/generate-brand.ts`
 * can import it directly with Node.
 */

export type MonogramOptions = {
  /** horizontal width of the heavy (\) strokes */
  thick?: number
  /** horizontal width of the hairline (/) stroke */
  hair?: number
  /** dx/dy slope of every diagonal */
  slope?: number
  /** serif thickness */
  serif?: number
  /** serif overhang on each side of the stem */
  overhang?: number
  /** crossbar thickness */
  bar?: number
}

export const CAP = 20
export const BASE = 120

const r = (n: number) => Math.round(n * 100) / 100

export function monogramGeometry(opts: MonogramOptions = {}) {
  const s = opts.slope ?? 0.4
  const W = opts.thick ?? 16
  const w = opts.hair ?? 3.5
  const t = opts.serif ?? 2.6
  const o = opts.overhang ?? 9
  const bt = opts.bar ?? 3
  const H = BASE - CAP
  const x0 = 20

  const xv = x0 + s * H // outer vertex of the V on the baseline
  const R2 = (y: number) => xv + s * (BASE - y)
  const xa = xv - w + s * H // apex of the A on the cap line
  const L3 = (y: number) => xa - W + s * (y - CAP)

  const yc = (xv - w - x0 - W + s * (BASE + CAP)) / (2 * s) // V crotch
  const xc = x0 + W + s * (yc - CAP)
  const yi = (xv - xa + W + s * (BASE + CAP)) / (2 * s) // A inner apex
  const xi = R2(yi)
  const footR = xa + s * H
  const footL = footR - W

  // Full ligature outline (single closed shape)
  const body = `M${r(x0)} ${CAP}H${r(x0 + W)}L${r(xc)} ${r(yc)}L${r(xa)} ${CAP}L${r(footR)} ${BASE}H${r(footL)}L${r(xi)} ${r(yi)}L${r(xv)} ${BASE}Z`

  // The two letters as separate shapes, for the intro animation.
  // V = heavy arm + hairline; A = hairline + heavy leg + crossbar + foot serif.
  const vOnly = `M${r(x0)} ${CAP}H${r(x0 + W)}L${r(xc)} ${r(yc)}L${r(xa)} ${CAP}H${r(xa + w)}L${r(xv)} ${BASE}Z`
  // The V split into its two pen strokes: heavy downstroke, hairline upstroke.
  const vHeavy = `M${r(x0)} ${CAP}H${r(x0 + W)}L${r(xc)} ${r(yc)}L${r(xv)} ${BASE}Z`
  const vHair = `M${r(xv)} ${BASE}L${r(xc)} ${r(yc)}L${r(xa)} ${CAP}H${r(xa + w)}Z`
  const aLegs =`M${r(xa)} ${CAP}L${r(footR)} ${BASE}H${r(footL)}L${r(xi)} ${r(yi)}L${r(xv)} ${BASE}Z`

  const barY = CAP + H * 0.655
  const bar = { x: r(R2(barY) - 1.5), y: r(barY - bt / 2), w: r(L3(barY) - R2(barY) + 3), h: bt }
  const serifTop = { x: r(x0 - o), y: CAP, w: r(W + o * 2), h: t }
  const serifFoot = { x: r(footL - o), y: r(BASE - t), w: r(W + o * 2), h: t }

  const minX = x0 - o
  const maxX = footR + o
  return {
    body,
    vOnly,
    vHeavy,
    vHair,
    aLegs,
    bar,
    serifTop,
    serifFoot,
    /** tight bounding box */
    box: { minX, maxX, minY: CAP, maxY: BASE, width: maxX - minX, height: BASE - CAP },
    points: { apex: [xa, CAP], vertex: [xv, BASE], crotch: [xc, yc], innerApex: [xi, yi] },
  }
}

export function monogramViewBox(pad = 4, g = monogramGeometry()) {
  return `${r(g.box.minX - pad)} ${r(g.box.minY - pad)} ${r(g.box.width + pad * 2)} ${r(g.box.height + pad * 2)}`
}

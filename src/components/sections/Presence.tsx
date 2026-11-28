import { useRef, useState } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { presence, site } from '@/config/site'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { cn } from '@/lib/cn'

/* Equirectangular projection of the real city coordinates. */
const LNG0 = 70.5
const LAT0 = 30.6
const K = 40
const project = (lat: number, lng: number) => ({ x: (lng - LNG0) * K, y: (LAT0 - lat) * K })
const W = 17 * K
const H = 15 * K
const hq = presence.find((p) => 'hq' in p) ?? presence[0]
const HQ = project(hq.lat, hq.lng)

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`

/**
 * Geographic presence, drawn like a surveyor's plate: a graticule, true
 * coordinates, and lines that travel outward from Gorakhpur as you scroll.
 */
export function Presence({ index = '05', compact = false }: { index?: string; compact?: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '.pr-map', start: 'top 75%', once: true } })
        tl.from('.pr-grid line', { drawSVG: '50% 50%', duration: 1.6, stagger: 0.03, ease: 'va.inOut' })
          .from('.pr-hq', { scale: 0, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(2)' }, 0.5)
          .from('.pr-route', { drawSVG: '0%', duration: 1.6, stagger: 0.18, ease: 'va.inOut' }, 0.8)
          .from('.pr-city', { scale: 0, transformOrigin: '50% 50%', duration: 0.7, stagger: 0.18, ease: 'back.out(2.2)' }, 1.4)
          .from('.pr-label', { autoAlpha: 0, x: -8, duration: 0.8, stagger: 0.18 }, 1.5)
        gsap.from('.pr-row', {
          yPercent: 60,
          autoAlpha: 0,
          duration: 1.1,
          stagger: 0.09,
          scrollTrigger: { trigger: '.pr-list', start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const lngLines = [72, 74, 76, 78, 80, 82, 84, 86]
  const latLines = [18, 20, 22, 24, 26, 28, 30]

  return (
    <section ref={root} className={cn('relative overflow-hidden', compact ? 'py-24 md:py-32' : 'py-28 md:py-40')} aria-labelledby="pr-title">
      <div className="container-x grid grid-cols-1 items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel index={index}>Geographic Presence</SectionLabel>
          <Reveal as="h2" id="pr-title" className="t-h1 mt-7">
            Rooted in {site.headquarters.city}. <em className="italic-accent">Trusted across India.</em>
          </Reveal>
          <p className="t-body mt-7 max-w-md" data-reveal="fade">
            From our headquarters in {site.headquarters.city}, our practice reaches Lucknow, Delhi, Hyderabad, Mumbai and other major
            Indian cities.
          </p>

          <ul className="pr-list mt-12 border-t border-line">
            {presence.map((p) => (
              <li key={p.city} className="overflow-hidden border-b border-line">
                <div
                  className="pr-row group flex items-baseline justify-between gap-4 py-4 transition-[padding] duration-700 ease-[var(--ease-out-expo)] hover:pl-3"
                  onPointerEnter={() => setActive(p.city)}
                  onPointerLeave={() => setActive(null)}
                >
                  <span
                    className={cn(
                      'font-serif text-[clamp(1.7rem,2.6vw,2.6rem)] leading-none transition-colors duration-500',
                      active === p.city && 'text-accent italic',
                    )}
                  >
                    {p.city}
                  </span>
                  <span className="t-meta text-right text-[0.62rem] text-muted">
                    {'hq' in p ? <span className="text-accent-strong">Headquarters · Since {site.established}</span> : p.region}
                  </span>
                </div>
              </li>
            ))}
            <li className="pr-row t-meta py-4 text-muted">&amp; other major Indian cities</li>
          </ul>
        </div>

        <div className="pr-map relative lg:col-span-6 lg:col-start-7">
          <svg viewBox={`-20 -20 ${W + 40} ${H + 40}`} className="h-auto w-full overflow-visible" role="img" aria-labelledby="pr-map-title">
            <title id="pr-map-title">
              Map of Vijay Associates&apos; presence: {presence.map((p) => p.city).join(', ')}
            </title>
            <g className="pr-grid" stroke="var(--line)" strokeWidth="1">
              {lngLines.map((lng) => {
                const x = (lng - LNG0) * K
                return <line key={`x${lng}`} x1={x} x2={x} y1={0} y2={H} />
              })}
              {latLines.map((lat) => {
                const y = (LAT0 - lat) * K
                return <line key={`y${lat}`} x1={0} x2={W} y1={y} y2={y} />
              })}
            </g>
            <g className="t-meta" fill="var(--fg-muted)" fontSize="11" letterSpacing="1.5">
              {lngLines.filter((_, i) => i % 2 === 0).map((lng) => (
                <text key={`tl${lng}`} x={(lng - LNG0) * K + 5} y={H + 16}>
                  {lng}°E
                </text>
              ))}
              {latLines.filter((_, i) => i % 2 === 0).map((lat) => (
                <text key={`tt${lat}`} x={-16} y={(LAT0 - lat) * K - 6}>
                  {lat}°N
                </text>
              ))}
            </g>

            {/* Routes from headquarters */}
            <g fill="none" stroke="var(--accent)" strokeWidth="1.2">
              {presence
                .filter((p) => !('hq' in p))
                .map((p) => {
                  const c = project(p.lat, p.lng)
                  // bow each route gently to the north-west of its chord
                  const dx = c.x - HQ.x
                  const dy = c.y - HQ.y
                  const len = Math.hypot(dx, dy)
                  let nx = -dy / len
                  let ny = dx / len
                  if (ny > 0) {
                    nx = -nx
                    ny = -ny
                  }
                  const mx = (HQ.x + c.x) / 2 + nx * len * 0.16
                  const my = (HQ.y + c.y) / 2 + ny * len * 0.16
                  const on = active === p.city
                  return (
                    <path
                      key={p.city}
                      className="pr-route transition-[stroke-width,opacity] duration-500"
                      d={`M${HQ.x} ${HQ.y} Q${mx} ${my} ${c.x} ${c.y}`}
                      strokeWidth={on ? 2.4 : 1.2}
                      opacity={active && !on ? 0.3 : 0.9}
                    />
                  )
                })}
            </g>

            {presence.map((p) => {
              const c = project(p.lat, p.lng)
              const isHq = 'hq' in p
              const on = active === p.city
              const labelLeft = p.city === 'Lucknow'
              return (
                <g key={p.city} onPointerEnter={() => setActive(p.city)} onPointerLeave={() => setActive(null)}>
                  {isHq && (
                    <>
                      <circle cx={c.x} cy={c.y} r="14" fill="var(--accent)" opacity="0.35" className="pulse-ring" />
                      <circle className="pr-hq" cx={c.x} cy={c.y} r="7" fill="var(--accent)" />
                    </>
                  )}
                  {!isHq && (
                    <circle
                      className="pr-city transition-[r] duration-500"
                      cx={c.x}
                      cy={c.y}
                      r={on ? 7 : 4.5}
                      fill="var(--bg)"
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />
                  )}
                  <g className="pr-label" transform={`translate(${c.x + (labelLeft ? -16 : 16)} ${c.y + 5})`}>
                    <text
                      textAnchor={labelLeft ? 'end' : 'start'}
                      fill="var(--fg)"
                      fontFamily="var(--font-serif)"
                      fontSize={isHq ? 30 : 24}
                      fontStyle={on || isHq ? 'italic' : 'normal'}
                    >
                      {p.city}
                    </text>
                    <text textAnchor={labelLeft ? 'end' : 'start'} y="20" fill="var(--fg-muted)" fontSize="10" letterSpacing="1.4">
                      {fmt(p.lat, 'N', 'S')} · {fmt(p.lng, 'E', 'W')}
                    </text>
                  </g>
                </g>
              )
            })}
          </svg>
          <p className="t-meta mt-4 text-right text-[0.6rem] text-muted">True coordinates · Equirectangular projection</p>
        </div>
      </div>
    </section>
  )
}

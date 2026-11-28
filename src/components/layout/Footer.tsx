import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { nav, presence, site } from '@/config/site'
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { useSmoothScroll } from '@/providers/SmoothScroll'
import { contactDisplay } from '@/lib/contact'
import { Monogram, monogram } from '@/components/brand/Monogram'
import { ContactQuickLinks, Pending } from '@/components/ui/ContactChannels'
import { ArrowIcon } from '@/components/ui/Button'
import { Magnetic } from '@/components/ui/Magnetic'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

const WORDMARK = 'Vijay Associates'

export function Footer() {
  const root = useRef<HTMLElement>(null)
  const { scrollTo } = useSmoothScroll()
  const address = contactDisplay.address()
  const socials = Object.entries(site.social).filter(([, url]) => Boolean(url))

  // The footer slides out from beneath the page only when it fits the viewport.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const update = () => {
      const fits =
        window.innerWidth >= 1024 &&
        el.offsetHeight <= window.innerHeight &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const next = String(fits)
      if (el.dataset.sticky !== next) {
        el.dataset.sticky = next
        ScrollTrigger.refresh()
      }
    }
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    update()
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  useGSAP(
    () => {
      const el = root.current
      const sentinel = el?.previousElementSibling
      if (!el || !sentinel) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const st = {
          trigger: sentinel,
          start: 'top bottom',
          end: () => `+=${el.offsetHeight}`,
          scrub: 0.8,
          invalidateOnRefresh: true,
        }
        gsap.fromTo('.f-char', { yPercent: 105 }, { yPercent: 0, stagger: 0.035, ease: 'none', scrollTrigger: st })
        gsap.fromTo('.f-content', { y: () => -Math.min(window.innerHeight * 0.18, 160) }, { y: 0, ease: 'none', scrollTrigger: st })
        gsap.fromTo('.f-mark', { rotate: -8, scale: 0.86 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: st })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="footer-reveal relative z-0 overflow-hidden bg-bg-2 text-fg" aria-labelledby="footer-title">
      {/* Outline monogram watermark */}
      <svg
        viewBox={monogram.viewBox}
        aria-hidden="true"
        className="f-mark pointer-events-none absolute -top-[6vw] -right-[8vw] w-[58vw] max-w-[900px] text-accent opacity-[0.07]"
      >
        <g fill="none" stroke="currentColor" strokeWidth="0.35">
          <path d={monogram.geo.body} />
          <rect x={monogram.geo.bar.x} y={monogram.geo.bar.y} width={monogram.geo.bar.w} height={monogram.geo.bar.h} />
          <rect x={monogram.geo.serifTop.x} y={monogram.geo.serifTop.y} width={monogram.geo.serifTop.w} height={monogram.geo.serifTop.h} />
          <rect x={monogram.geo.serifFoot.x} y={monogram.geo.serifFoot.y} width={monogram.geo.serifFoot.w} height={monogram.geo.serifFoot.h} />
        </g>
      </svg>

      <div className="f-content container-x relative pt-20 md:pt-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="t-eyebrow mb-6 text-accent-strong">Begin a conversation</p>
            <h2 id="footer-title" className="t-h2 max-w-[14ch]">
              A property decision ahead? <em className="italic-accent">Let&apos;s talk.</em>
            </h2>
            <Magnetic className="mt-8">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-5 text-[0.72rem] font-semibold tracking-[0.24em] uppercase"
                data-cursor="Talk"
              >
                <span
                  data-magnetic-inner
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-line-strong transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink"
                >
                  <ArrowIcon direction="up-right" className="h-4 w-4" />
                </span>
                <span className="link-line">Contact us</span>
              </Link>
            </Magnetic>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6">
            <div>
              <p className="t-eyebrow mb-5 text-muted">Navigate</p>
              <ul className="space-y-2.5 text-[0.95rem]">
                {nav.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to} className="link-line">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="t-eyebrow mb-5 text-muted">Presence</p>
              <ul className="space-y-2.5 text-[0.95rem]">
                {presence.map((p) => (
                  <li key={p.city} className="flex items-center gap-2">
                    {p.city}
                    {'hq' in p && <span className="t-meta text-[0.58rem] text-accent-strong">HQ</span>}
                  </li>
                ))}
                <li className="text-muted">&amp; other major cities</li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="t-eyebrow mb-5 text-muted">Office</p>
              <address className="text-[0.95rem] leading-relaxed not-italic">
                {address ? address.map((l) => <span key={l} className="block">{l}</span>) : <Pending>Address to be added</Pending>}
              </address>
              {socials.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.85rem]">
                  {socials.map(([name, url]) => (
                    <li key={name}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="link-line capitalize">
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-6">
          <ContactQuickLinks className="grid gap-3 md:grid-cols-3 md:space-y-0" />
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="relative mt-8 overflow-hidden px-[2vw] md:mt-4" aria-hidden="true">
        <p className="flex justify-center font-serif text-[clamp(3.2rem,12.2vw,15.5rem)] leading-[0.9] font-light tracking-[-0.04em] whitespace-nowrap">
          {[...WORDMARK].map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.12em]">
              <span className={`f-char inline-block ${i >= 6 ? 'italic text-accent' : ''}`}>{ch === ' ' ? ' ' : ch}</span>
            </span>
          ))}
        </p>
      </div>

      <div className="container-x relative flex flex-col gap-5 border-t border-line py-6 text-[0.72rem] text-muted md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Monogram className="h-5 w-auto text-accent" aria-hidden="true" />
          <span>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </span>
        </div>
        <span className="md:text-center">
          Photography shown is illustrative ·{' '}
          <Link to="/brand" className="link-line">
            Brand assets
          </Link>
        </span>
        <div className="flex items-center gap-6">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex items-center gap-3 font-semibold tracking-[0.2em] text-fg uppercase"
            data-cursor="Top"
          >
            Back to top
            <ArrowIcon direction="up" className="transition-transform duration-500 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>
    </footer>
  )
}

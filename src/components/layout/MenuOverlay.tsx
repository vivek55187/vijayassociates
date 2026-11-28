import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { nav, site } from '@/config/site'
import { useAppState } from '@/providers/AppState'
import { useSmoothScroll } from '@/providers/SmoothScroll'
import { Img } from '@/components/ui/Img'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ContactQuickLinks } from '@/components/ui/ContactChannels'
import type { MediaKey } from '@/data/media'
import { cn } from '@/lib/cn'

const EASE = [0.76, 0, 0.24, 1] as const
const OUT = [0.16, 1, 0.3, 1] as const

const previews: Record<string, MediaKey> = {
  '/': 'heroFacade',
  '/about': 'blueprint',
  '/work': 'whiteGeometry',
  '/gorakhpur': 'duskResidence',
  '/contact': 'interiorWarm',
}

export function MenuOverlay() {
  const { menuOpen, setMenuOpen } = useAppState()
  const { lock } = useSmoothScroll()
  const location = useLocation()
  const [hovered, setHovered] = useState<string>(location.pathname)
  const panel = useRef<HTMLDivElement>(null)

  // Close on navigation
  useEffect(() => {
    setMenuOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    lock(true)
    setHovered(location.pathname)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
      // Keep focus inside the menu + header
      if (e.key === 'Tab' && panel.current) {
        const focusables = [
          ...document.querySelectorAll<HTMLElement>('header button, header a'),
          ...panel.current.querySelectorAll<HTMLElement>('a, button'),
        ].filter((el) => el.offsetParent !== null)
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }), 450)
    return () => {
      lock(false)
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen])

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          key="menu"
          id="site-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-[65] overflow-y-auto bg-bg-2 text-fg"
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.8, ease: EASE, delay: 0.15 } }}
          transition={{ duration: 0.95, ease: EASE }}
        >
          <div className="container-x grid min-h-full grid-cols-1 gap-10 pt-28 pb-10 lg:grid-cols-12 lg:pt-32">
            <nav aria-label="Menu" className="lg:col-span-7">
              <ul className="flex flex-col">
                {nav.map((item, i) => {
                  const active = location.pathname === item.to
                  return (
                    <li key={item.to} className="border-b border-line first:border-t">
                      <Link
                        to={item.to}
                        onClick={() => setMenuOpen(false)}
                        onPointerEnter={() => setHovered(item.to)}
                        onFocus={() => setHovered(item.to)}
                        className="group flex items-baseline gap-5 py-4 md:gap-8 md:py-5"
                        aria-current={active ? 'page' : undefined}
                      >
                        <span className="overflow-hidden">
                          <motion.span
                            className="t-meta block text-accent-strong"
                            initial={{ y: '110%' }}
                            animate={{ y: '0%', transition: { duration: 1, ease: OUT, delay: 0.35 + i * 0.07 } }}
                            exit={{ y: '110%', transition: { duration: 0.4, ease: EASE } }}
                          >
                            {item.index}
                          </motion.span>
                        </span>
                        <span className="overflow-hidden pb-[0.08em]">
                          <motion.span
                            className={cn(
                              'block font-serif text-[clamp(2.6rem,7vw,6.2rem)] leading-[0.95] font-light tracking-[-0.02em] transition-[color,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3',
                              active ? 'text-accent italic' : 'group-hover:text-accent',
                            )}
                            initial={{ y: '110%' }}
                            animate={{ y: '0%', transition: { duration: 1.1, ease: OUT, delay: 0.3 + i * 0.07 } }}
                            exit={{ y: '-110%', transition: { duration: 0.5, ease: EASE, delay: i * 0.02 } }}
                          >
                            {item.label}
                          </motion.span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <motion.aside
              className="flex flex-col justify-between gap-10 lg:col-span-4 lg:col-start-9"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 1, ease: OUT, delay: 0.55 } }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <div className="relative hidden aspect-[4/5] overflow-hidden lg:block">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={hovered}
                    className="absolute inset-0"
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 }}
                    animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.3 } }}
                    transition={{ duration: 0.9, ease: EASE }}
                  >
                    <Img name={previews[hovered] ?? 'heroFacade'} sizes="30vw" width={960} />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-charcoal/70 to-transparent p-5">
                  <p className="t-eyebrow text-ivory/80">Illustrative imagery</p>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <p className="t-eyebrow mb-4 text-muted">Get in touch</p>
                  <ContactQuickLinks />
                </div>
                <div className="flex items-center justify-between border-t border-line pt-6">
                  <ThemeToggle withLabel />
                  <p className="t-meta text-muted">
                    Est. {site.established} · {site.headquarters.city}
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

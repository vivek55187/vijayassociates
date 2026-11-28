import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { motion } from 'framer-motion'
import { nav } from '@/config/site'
import { useAppState } from '@/providers/AppState'
import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Button } from '@/components/ui/Button'
import { Magnetic } from '@/components/ui/Magnetic'
import { cn } from '@/lib/cn'

const EASE = [0.16, 1, 0.3, 1] as const

export function Header() {
  const { introDone, menuOpen, setMenuOpen, headerTone } = useAppState()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > window.innerHeight * 0.6)
        last = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setHidden(false)
  }, [location.pathname])

  // Return focus to the trigger when the menu closes.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !menuOpen) menuBtn.current?.focus({ preventScroll: true })
    wasOpen.current = menuOpen
  }, [menuOpen])

  const onImage = headerTone === 'image' && !scrolled && !menuOpen
  const solid = scrolled && !menuOpen

  return (
    <motion.header
      initial={false}
      animate={{ y: !introDone ? '-120%' : hidden && !menuOpen ? '-120%' : '0%' }}
      transition={{ duration: introDone ? 0.9 : 0, ease: EASE, delay: introDone && !scrolled ? 0.35 : 0 }}
      className={cn(
        'fixed inset-x-0 top-0 z-[70] transition-colors duration-700 ease-[var(--ease-out-expo)]',
        onImage ? 'text-ivory' : 'text-fg',
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 border-b transition-[opacity,background-color] duration-700',
          solid ? 'border-line bg-bg/80 opacity-100 backdrop-blur-xl' : 'border-transparent opacity-0',
        )}
      />
      {onImage && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-charcoal/55 to-transparent" />
      )}
      <div
        className={cn(
          'container-x relative flex items-center justify-between transition-[height] duration-700 ease-[var(--ease-out-expo)]',
          solid ? 'h-[4.5rem]' : 'h-[5.5rem] md:h-24',
        )}
      >
        <Logo compact={scrolled && !menuOpen} className={onImage ? '[&_svg]:text-rose' : ''} />

        <nav aria-label="Primary" className="hidden items-center gap-9 xl:flex">
          {nav.slice(1).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="group relative py-2 text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
            >
              {({ isActive }) => (
                <>
                  <span className={cn('link-line transition-opacity duration-500', isActive ? 'opacity-100' : 'opacity-75 group-hover:opacity-100')}>
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-5">
          <ThemeToggle />
          <div className="hidden md:block">
            <Button
              to="/contact"
              variant={onImage ? 'light' : 'ghost'}
              className="!h-11 !px-6 !text-[0.66rem]"
              cursor="Talk"
            >
              Let&apos;s Connect
            </Button>
          </div>
          <Magnetic strength={0.4}>
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="group flex h-11 items-center gap-3 pl-2"
              data-cursor={menuOpen ? 'Close' : 'Menu'}
            >
              <span className="hidden text-[0.68rem] font-semibold tracking-[0.24em] uppercase sm:block" data-magnetic-inner>
                <span className="relative block h-[1.2em] overflow-hidden">
                  <motion.span
                    className="block"
                    animate={{ y: menuOpen ? '-100%' : '0%' }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    <span className="block">Menu</span>
                    <span className="block">Close</span>
                  </motion.span>
                </span>
              </span>
              <span className="relative block h-3 w-7" aria-hidden="true">
                <motion.span
                  className="absolute left-0 h-px w-full bg-current"
                  animate={menuOpen ? { top: '50%', rotate: 45 } : { top: '15%', rotate: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
                <motion.span
                  className="absolute right-0 h-px bg-current"
                  animate={menuOpen ? { top: '50%', rotate: -45, width: '100%' } : { top: '85%', rotate: 0, width: '62%' }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              </span>
            </button>
          </Magnetic>
        </div>
      </div>
    </motion.header>
  )
}

import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { motion } from 'framer-motion'
import { ScrollTrigger } from '@/lib/gsap'
import { useAppState, type HeaderTone } from '@/providers/AppState'
import { useSmoothScroll } from '@/providers/SmoothScroll'
import { useReducedMotion } from '@/hooks/useMedia'
import { Monogram } from '@/components/brand/Monogram'
import { Footer } from './Footer'

/** Counts client-side navigations so only real page changes play the curtain. */
export const routeInfo = { navigations: 0 }

const PageReadyContext = createContext(true)
/** True once the intro and the page-enter curtain have finished. */
export const usePageReady = () => useContext(PageReadyContext)

const EASE = [0.76, 0, 0.24, 1] as const

type Props = {
  children: ReactNode
  /** Document title (suffixed with the brand) */
  title?: string
  description?: string
  /** 'image' when the page opens on full-bleed photography */
  tone?: HeaderTone
}

export function PageShell({ children, title, description, tone = 'image' }: Props) {
  const { introDone, setHeaderTone } = useAppState()
  const { scrollTo } = useSmoothScroll()
  const location = useLocation()
  const reduce = useReducedMotion()
  const [isFirst] = useState(() => routeInfo.navigations === 0)
  const [entered, setEntered] = useState(isFirst || reduce)

  useLayoutEffect(() => setHeaderTone(tone), [tone, setHeaderTone])

  useEffect(() => {
    document.title = title ? `${title} — Vijay Associates` : 'Vijay Associates — Where Vision Meets Value'
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])

  // Measure scroll positions once the page and its media have settled.
  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    document.fonts?.ready.then(onLoad).catch(() => {})
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  // Deep links (/work#land) once the page is on screen.
  useEffect(() => {
    if (!entered || !location.hash) return
    const t = window.setTimeout(() => {
      const el = document.querySelector(location.hash)
      if (el instanceof HTMLElement) scrollTo(el, { offset: -90 })
    }, 250)
    return () => window.clearTimeout(t)
  }, [entered, location.hash, scrollTo])

  const ready = introDone && entered

  return (
    <PageReadyContext.Provider value={ready}>
      <div className="relative">
        <main id="main" tabIndex={-1} className="relative z-10 bg-bg outline-none">
          {children}
        </main>
        {/* Marks the end of the page for the footer reveal */}
        <div aria-hidden="true" className="relative z-10 h-px bg-bg" />
        <Footer />
      </div>

      {/* Exit curtain — rises over the outgoing page */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-charcoal-2 text-rose"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        exit={reduce ? { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0 } } : { clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: 0.85, ease: EASE }}
      >
        <Monogram className="h-12 w-auto opacity-80" aria-hidden="true" />
      </motion.div>

      {/* Enter curtain — lifts off the incoming page */}
      {!isFirst && !reduce && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[84] bg-rose"
            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.22 }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-charcoal-2 text-rose"
            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.08 }}
            onAnimationComplete={() => setEntered(true)}
          >
            <motion.span initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -30 }} transition={{ duration: 0.5, ease: EASE }}>
              <Monogram className="h-12 w-auto opacity-80" aria-hidden="true" />
            </motion.span>
          </motion.div>
        </>
      )}
    </PageReadyContext.Provider>
  )
}

import Lenis from 'lenis'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'

type Ctx = {
  lenis: Lenis | null
  /** Smoothly scroll to a selector, element or offset. */
  scrollTo: (target: string | number | HTMLElement, opts?: { immediate?: boolean; offset?: number }) => void
  /** Lock/unlock page scroll (menus, loader, dialogs). */
  lock: (locked: boolean) => void
}

const SmoothScrollContext = createContext<Ctx | null>(null)

/**
 * Lenis drives smooth wheel scrolling on desktop; touch devices keep their
 * native scrolling. Lenis is ticked by GSAP's ticker so ScrollTrigger and
 * Lenis share one frame loop. Disabled entirely for reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const lockCount = useRef(0)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      autoRaf: false,
    })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  const scrollTo = useCallback<Ctx['scrollTo']>(
    (target, opts = {}) => {
      if (lenis) {
        lenis.scrollTo(target, { immediate: opts.immediate, offset: opts.offset ?? 0, force: true, duration: 1.6 })
        return
      }
      const behavior: ScrollBehavior = opts.immediate ? 'auto' : 'smooth'
      if (typeof target === 'number') return window.scrollTo({ top: target, behavior })
      const el = typeof target === 'string' ? document.querySelector(target) : target
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0)
        window.scrollTo({ top, behavior })
      }
    },
    [lenis],
  )

  const lock = useCallback(
    (locked: boolean) => {
      lockCount.current = Math.max(0, lockCount.current + (locked ? 1 : -1))
      const isLocked = lockCount.current > 0
      document.documentElement.classList.toggle('is-locked', isLocked)
      if (isLocked) lenis?.stop()
      else lenis?.start()
    },
    [lenis],
  )

  const value = useMemo(() => ({ lenis, scrollTo, lock }), [lenis, scrollTo, lock])
  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext)
  if (!ctx) throw new Error('useSmoothScroll must be used inside <SmoothScroll>')
  return ctx
}

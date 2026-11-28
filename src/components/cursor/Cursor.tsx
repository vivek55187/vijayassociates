import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { useFinePointer, useReducedMotion } from '@/hooks/useMedia'

/**
 * Desktop-only cursor: a precise dot plus a trailing ring that expands over
 * interactive elements and can carry a label (data-cursor="View").
 * Disabled for touch devices and reduced motion; the native cursor returns.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const enabled = fine && !reduce
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return
    const root = document.documentElement
    root.classList.add('has-cursor')

    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' })
    let visible = false

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!visible) {
        visible = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.3 })
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }

    let current: Element | null = null
    const over = (e: PointerEvent) => {
      const target = e.target as Element | null
      const field = target?.closest('input, textarea, select, [contenteditable]')
      const hit = field ? null : target?.closest('a, button, [data-cursor], label, summary')
      if (field) {
        gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.2 })
        current = field
        return
      }
      if (current && current.matches?.('input, textarea, select, [contenteditable]')) {
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.2 })
      }
      if (hit === current) return
      current = hit ?? null
      const text = hit?.getAttribute('data-cursor') ?? ''
      const isMedia = hit?.hasAttribute('data-cursor-media')
      setLabel(text && text !== 'Home' ? text : '')
      gsap.to(ring.current, {
        scale: hit ? (text && text !== 'Home' ? 2.6 : 1.7) : 1,
        backgroundColor: hit && (isMedia || text) ? 'rgba(201,137,117,0.92)' : 'rgba(201,137,117,0)',
        borderColor: hit ? 'rgba(201,137,117,0.9)' : 'rgba(201,137,117,0.55)',
        duration: 0.5,
        ease: 'va.out',
      })
      gsap.to(dot.current, { scale: hit ? 0 : 1, duration: 0.35 })
    }

    const leave = () => {
      visible = false
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.3 })
    }
    const down = () => gsap.to(ring.current, { scale: '-=0.25', duration: 0.2 })
    const up = () => gsap.to(ring.current, { scale: '+=0.25', duration: 0.3 })

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)

    return () => {
      root.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150]">
      <div
        ref={ring}
        className="invisible fixed top-0 left-0 -mt-5 -ml-5 flex h-10 w-10 items-center justify-center rounded-full border opacity-0"
        style={{ borderColor: 'rgba(201,137,117,0.55)' }}
      >
        <span className="text-[0.32rem] font-bold tracking-[0.2em] text-charcoal uppercase">{label}</span>
      </div>
      <div ref={dot} className="invisible fixed top-0 left-0 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-rose opacity-0" />
    </div>
  )
}

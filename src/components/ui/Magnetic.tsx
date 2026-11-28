import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '@/lib/gsap'
import { useFinePointer, useReducedMotion } from '@/hooks/useMedia'
import { cn } from '@/lib/cn'

/**
 * Magnetic wrapper — the child drifts toward the pointer and springs back.
 * Inner content ([data-magnetic-inner]) travels further, giving depth.
 */
export function Magnetic({
  children,
  strength = 0.32,
  className,
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || !fine || reduce) return
    const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]')
    const xTo = gsap.quickTo(el, 'x', { duration: 0.9, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.9, ease: 'elastic.out(1, 0.4)' })
    const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }) : null
    const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }) : null

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width / 2)
      const y = e.clientY - (r.top + r.height / 2)
      xTo(x * strength)
      yTo(y * strength)
      ixTo?.(x * strength * 0.45)
      iyTo?.(y * strength * 0.45)
    }
    const leave = () => {
      xTo(0)
      yTo(0)
      ixTo?.(0)
      iyTo?.(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.set([el, inner].filter(Boolean), { x: 0, y: 0 })
    }
  }, [fine, reduce, strength])

  return (
    <span ref={ref} className={cn('inline-flex will-change-transform', className)}>
      {children}
    </span>
  )
}

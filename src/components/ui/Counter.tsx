import { useRef } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'

const fmt = (n: number) => Math.round(n).toLocaleString('en-IN')

/** Number that counts up when scrolled into view. Screen readers get the final value. */
export function Counter({ value, suffix = '', className }: { value: number; suffix?: string; className?: string }) {
  const num = useRef<HTMLSpanElement>(null)

  useGSAP(() => {
    const el = num.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      const o = { v: 0 }
      el.textContent = fmt(0)
      gsap.to(o, {
        v: value,
        duration: 2.6,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = fmt(o.v)
        },
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
      return () => {
        el.textContent = fmt(value)
      }
    })
    return () => mm.revert()
  })

  return (
    <span className={className} aria-label={`${fmt(value)}${suffix}`} role="text">
      <span ref={num} aria-hidden="true" className="tabular-nums">
        {fmt(value)}
      </span>
      <span aria-hidden="true">{suffix}</span>
    </span>
  )
}

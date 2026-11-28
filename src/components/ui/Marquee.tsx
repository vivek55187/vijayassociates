import { useRef, type ReactNode } from 'react'
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/cn'

/**
 * Infinite marquee whose speed and direction respond to scroll velocity —
 * scroll down and it surges forward, scroll up and it reverses.
 */
export function Marquee({ children, className, duration = 28 }: { children: ReactNode; className?: string; duration?: number }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const track = root.current?.querySelector('.mq-track')
        if (!track) return
        const loop = gsap.to(track, { xPercent: -50, duration, ease: 'none', repeat: -1 })
        let direction = 1
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            if (self.direction !== direction) direction = self.direction
            const boost = Math.min(Math.abs(self.getVelocity()) / 250, 5)
            gsap.to(loop, { timeScale: direction * (1 + boost), duration: 0.25, overwrite: true })
            gsap.to(loop, { timeScale: direction, duration: 1.4, delay: 0.25, ease: 'power2.out' })
          },
        })
        return () => {
          st.kill()
          loop.kill()
        }
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className={cn('overflow-hidden', className)} aria-hidden="true">
      <div className="mq-track flex w-max">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center">{children}</div>
      </div>
    </div>
  )
}

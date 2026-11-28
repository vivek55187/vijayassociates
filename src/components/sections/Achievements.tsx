import { useRef, type ReactNode } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { achievements } from '@/config/site'
import { Counter } from '@/components/ui/Counter'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { cn } from '@/lib/cn'

/**
 * Animated achievements. Numerals rise out of a mask and count up while
 * the column rules draw themselves downward.
 */
export function Achievements({
  index = '02',
  heading = (
    <>
      Two decades, <em className="italic-accent">measured in trust.</em>
    </>
  ),
  className,
}: {
  index?: string
  heading?: ReactNode
  className?: string
}) {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const st = { trigger: '.ach-grid', start: 'top 82%', once: true }
        gsap.from('.ach-rule', { scaleY: 0, transformOrigin: '50% 0%', duration: 1.6, stagger: 0.15, ease: 'va.inOut', scrollTrigger: st })
        gsap.from('.ach-num', { yPercent: 105, duration: 1.6, stagger: 0.15, ease: 'va.out', scrollTrigger: st })
        gsap.from('.ach-copy', { y: 26, autoAlpha: 0, duration: 1.2, stagger: 0.15, delay: 0.45, scrollTrigger: st })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className={cn('relative border-y border-line bg-bg-2 py-24 md:py-36', className)} aria-labelledby="ach-title">
      <div className="container-x">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel index={index}>In Numbers</SectionLabel>
            <Reveal as="h2" id="ach-title" className="t-h1 mt-7 max-w-[13ch]">
              {heading}
            </Reveal>
          </div>
          <p className="t-body max-w-xs" data-reveal="fade">
            A record built one relationship at a time — across Gorakhpur and India&apos;s major cities.
          </p>
        </div>

        <div className="ach-grid mt-16 grid grid-cols-1 md:mt-24 md:grid-cols-3">
          {achievements.map((a, i) => (
            <div key={a.label} className="relative py-8 md:px-10 md:py-4 md:first:pl-0">
              <span
                className={cn('ach-rule absolute top-0 left-0 hidden h-full w-px bg-line md:block', i === 0 && 'md:hidden')}
                aria-hidden="true"
              />
              <span className="absolute inset-x-0 top-0 h-px bg-line md:hidden" aria-hidden="true" />
              <div className="overflow-hidden pb-[0.05em]">
                <div className="ach-num t-num text-[clamp(4.6rem,10vw,10.5rem)] leading-[0.9]">
                  <Counter value={a.value} suffix={a.suffix} className="[&>span:last-child]:text-accent" />
                </div>
              </div>
              <div className="ach-copy mt-6">
                <p className="t-eyebrow text-fg">{a.label}</p>
                <p className="t-body mt-2">{a.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

import { useRef, type ReactNode } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import type { MediaKey } from '@/data/media'
import { Img } from '@/components/ui/Img'
import { ArrowIcon, Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'

/**
 * Full-bleed closing banner. The photograph is framed by an inset that
 * relaxes to the edges as it reaches the centre of the screen.
 */
export function CtaBanner({
  image,
  eyebrow,
  title,
  body,
  primary = { to: '/contact', label: "Let's Connect" },
  secondary,
}: {
  image: MediaKey
  eyebrow: string
  title: ReactNode
  body?: string
  primary?: { to: string; label: string }
  secondary?: { to: string; label: string }
}) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '.cb-frame',
          { clipPath: 'inset(8% 6% 8% 6% round 2px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 20%', scrub: true },
          },
        )
        gsap.fromTo('.cb-media', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
        gsap.from('.cb-fade', { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1.2, scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-bg">
      <div className="cb-frame relative flex min-h-[86svh] items-end overflow-hidden text-ivory">
        <div className="absolute inset-0">
          <div className="cb-media absolute -inset-y-[12%] inset-x-0">
            <Img name={image} sizes="100vw" width={1920} />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-charcoal/90 via-charcoal/45 to-charcoal/20" />
        </div>
        <div className="container-x relative grid gap-10 pt-40 pb-14 md:grid-cols-12 md:pb-20">
          <div className="md:col-span-8">
            <p className="cb-fade t-eyebrow flex items-center gap-4 text-ivory/80">
              <span className="h-px w-10 bg-rose" aria-hidden="true" />
              {eyebrow}
            </p>
            <Reveal as="h2" className="t-display mt-6 max-w-[14ch]">
              {title}
            </Reveal>
          </div>
          <div className="flex flex-col justify-end gap-8 md:col-span-4">
            {body && <p className="cb-fade max-w-sm text-[1.02rem] leading-relaxed text-ivory/80">{body}</p>}
            <div className="cb-fade flex flex-wrap gap-3">
              <Button to={primary.to} variant="rose" icon={<ArrowIcon />} cursor="Go">
                {primary.label}
              </Button>
              {secondary && (
                <Button to={secondary.to} variant="light" cursor="Go">
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

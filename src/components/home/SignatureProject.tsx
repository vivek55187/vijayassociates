import { useRef } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { projectTitle, signatureProject } from '@/data/project'
import { Img } from '@/components/ui/Img'
import { ArrowIcon, Button } from '@/components/ui/Button'

/**
 * 06 — Signature project. A small window onto Gorakhpur expands until it
 * fills the screen; the words "A New / Chapter" part like doors and the
 * project presentation settles into place.
 */
export function SignatureProject() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.desktop, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: '.sp-pin', start: 'top top', end: '+=170%', pin: true, scrub: 1 },
        })
        tl.fromTo('.sp-frame', { clipPath: 'inset(22% 33% 22% 33%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0)
          .fromTo('.sp-media', { scale: 1.35 }, { scale: 1, duration: 1.2 }, 0)
          .fromTo('.sp-left', { xPercent: 0 }, { xPercent: -70, autoAlpha: 0, duration: 0.8 }, 0.05)
          .fromTo('.sp-right', { xPercent: 0 }, { xPercent: 70, autoAlpha: 0, duration: 0.8 }, 0.05)
          .fromTo('.sp-shade', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.55)
          .from('.sp-content > *', { y: 50, autoAlpha: 0, stagger: 0.07, duration: 0.45 }, 0.8)
      })
      mm.add(MQ.mobile, () => {
        gsap.fromTo(
          '.sp-frame',
          { clipPath: 'inset(10% 8% 10% 8%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.sp-pin', start: 'top 85%', end: 'top 15%', scrub: true } },
        )
        gsap.from('.sp-content > *', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1.1, scrollTrigger: { trigger: '.sp-content', start: 'top 85%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-bg" aria-labelledby="sp-title">
      <div className="sp-pin relative h-[100svh] min-h-[620px] overflow-hidden">
        <div className="sp-frame absolute inset-0 overflow-hidden">
          <div className="sp-media absolute inset-0">
            <Img name={signatureProject.hero} sizes="100vw" width={1920} />
          </div>
          <div className="sp-shade absolute inset-0 bg-linear-to-t from-charcoal/90 via-charcoal/45 to-charcoal/30 lg:opacity-0" />
        </div>

        {/* Parting words (desktop) */}
        <div
          className="pointer-events-none absolute inset-0 hidden items-center justify-center gap-[34vw] text-ivory mix-blend-difference lg:flex"
          aria-hidden="true"
        >
          <span className="sp-left t-display">A New</span>
          <span className="sp-right t-display italic">Chapter</span>
        </div>

        <div className="sp-content container-x absolute inset-x-0 bottom-0 pb-12 text-ivory md:pb-16">
          <p className="t-eyebrow flex items-center gap-4 text-ivory/80">
            <span className="tabular-nums">06</span>
            <span className="h-px w-10 bg-rose" aria-hidden="true" />
            Signature Project · {signatureProject.city}
          </p>
          <h2 id="sp-title" className="t-display mt-6 max-w-[12ch]">
            {projectTitle}
          </h2>
          <div className="mt-8 grid items-end gap-8 md:grid-cols-12">
            <p className="max-w-lg text-[1.02rem] leading-relaxed text-ivory/80 md:col-span-6">
              Where our story began in {signatureProject.city}, a new chapter is taking shape. Verified project details will be
              unveiled soon.
            </p>
            <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
              <span className="t-meta mr-3 rounded-full border border-ivory/30 px-4 py-2 text-[0.62rem] text-ivory/80">
                {signatureProject.status}
              </span>
              <Button to="/gorakhpur" variant="rose" icon={<ArrowIcon />} cursor="Discover">
                Discover the project
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

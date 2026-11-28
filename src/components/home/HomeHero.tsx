import { useEffect, useRef } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { usePageReady } from '@/components/layout/PageShell'
import { Img } from '@/components/ui/Img'
import { ArrowIcon, Button } from '@/components/ui/Button'
import { presence, site } from '@/config/site'

/**
 * Opening sequence — the frame opens like an aperture, the photograph
 * settles from a slow push-in, and the headline rises line by line.
 * On scroll the layers separate: image sinks, type lifts and dissolves.
 */
export function HomeHero() {
  const root = useRef<HTMLElement>(null)
  const ready = usePageReady()
  const readyRef = useRef(ready)
  readyRef.current = ready
  const intro = useRef<gsap.core.Timeline | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'va.out' } })
        tl.fromTo('.h-frame', { clipPath: 'inset(16% 24% 16% 24%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.9, ease: 'va.inOut' })
          .fromTo('.h-media', { scale: 1.5 }, { scale: 1.1, duration: 2.8 }, 0)
          .from('.h-line-inner', { yPercent: 118, rotate: 2.5, transformOrigin: '0% 0%', duration: 1.6, stagger: 0.13 }, 0.8)
          .from('.h-rule', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.8, ease: 'va.inOut' }, 1.0)
          .from('.h-fade', { y: 34, autoAlpha: 0, duration: 1.3, stagger: 0.09 }, 1.2)
        intro.current = tl
        if (readyRef.current) tl.play()

        const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to('.h-media-wrap', { yPercent: 16, ease: 'none', scrollTrigger: st })
        gsap.to('.h-content', { yPercent: -14, ease: 'none', scrollTrigger: st })
        gsap.to('.h-title', { yPercent: -10, letterSpacing: '0.01em', ease: 'none', scrollTrigger: st })
        gsap.to('.h-content', { autoAlpha: 0, ease: 'power1.in', scrollTrigger: { ...st, end: 'bottom 25%' } })
        gsap.to('.h-shade', { opacity: 0.8, ease: 'none', scrollTrigger: st })
        return () => {
          intro.current = null
        }
      })

      // Pointer depth on desktop
      mm.add(MQ.desktop, () => {
        const xTo = gsap.quickTo('.h-pointer', 'x', { duration: 1.8, ease: 'power3' })
        const yTo = gsap.quickTo('.h-pointer', 'y', { duration: 1.8, ease: 'power3' })
        const move = (e: PointerEvent) => {
          xTo((e.clientX / window.innerWidth - 0.5) * -26)
          yTo((e.clientY / window.innerHeight - 0.5) * -18)
        }
        window.addEventListener('pointermove', move)
        return () => window.removeEventListener('pointermove', move)
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    if (ready) intro.current?.play()
  }, [ready])

  return (
    <section ref={root} className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-charcoal text-ivory" aria-label="Introduction">
      <div className="h-frame absolute inset-0 overflow-hidden">
        <div className="h-media-wrap absolute inset-0">
          <div className="h-pointer absolute -inset-[3%]">
            <div className="h-media absolute inset-0">
              <Img name="heroFacade" priority sizes="100vw" width={1920} />
            </div>
          </div>
        </div>
        <div className="h-shade absolute inset-0 bg-charcoal opacity-20 md:opacity-30" />
        <div className="absolute inset-0 bg-linear-to-t from-charcoal via-charcoal/20 to-charcoal/45" />
        <div className="absolute inset-y-0 left-0 hidden w-2/3 bg-linear-to-r from-charcoal/60 to-transparent md:block" />
      </div>

      <div className="h-content container-x relative flex h-full flex-col justify-end pt-28 pb-8 md:pb-12">
        <p className="h-fade t-eyebrow mb-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-ivory/80 md:mb-9">
          <span className="whitespace-nowrap">Real Estate Consultancy</span>
          <span className="h-px w-10 bg-rose" aria-hidden="true" />
          <span className="whitespace-nowrap">Since {site.established}</span>
        </p>

        <h1 className="h-title t-mega">
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="h-line-inner block">Where Vision</span>
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="h-line-inner block pl-[9vw] md:pl-[14vw]">
              Meets <em className="font-light text-rose-light italic">Value.</em>
            </span>
          </span>
        </h1>

        <div className="h-rule mt-8 h-px bg-ivory/25 md:mt-12" aria-hidden="true" />

        <div className="mt-7 grid items-end gap-7 md:mt-9 md:grid-cols-12">
          <p className="h-fade max-w-md text-[1.02rem] leading-relaxed text-ivory/80 md:col-span-5 md:text-[1.08rem]">
            Creating meaningful real estate relationships through experience, insight and a commitment to excellence.
          </p>
          <div className="h-fade flex flex-wrap gap-3 md:col-span-7 md:justify-end">
            <Button to="/about" variant="rose" icon={<ArrowIcon />} cursor="Story">
              Explore Our Story
            </Button>
            <Button to="/contact" variant="light" cursor="Talk">
              Let&apos;s Connect
            </Button>
          </div>
        </div>

        <div className="h-fade t-meta mt-9 hidden items-center justify-between text-[0.64rem] text-ivory/55 md:flex">
          <span>
            {site.headquarters.lat.toFixed(2)}° N — {site.headquarters.lng.toFixed(2)}° E
          </span>
          <span className="flex items-center gap-3">
            Scroll
            <span className="relative block h-9 w-px overflow-hidden bg-ivory/20" aria-hidden="true">
              <span className="scroll-cue absolute inset-0 bg-rose" />
            </span>
          </span>
          <span>{presence.map((p) => p.city).join(' · ')}</span>
        </div>
      </div>
    </section>
  )
}

import { useRef } from 'react'
import { Link } from 'react-router'
import { gsap, MQ, SplitText, useGSAP } from '@/lib/gsap'
import { useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Img } from '@/components/ui/Img'
import { ArrowIcon } from '@/components/ui/Button'
import { site, yearsOfPractice } from '@/config/site'

/**
 * 01 — Brand introduction. The statement is read *by scrolling*: each word
 * brightens as it passes, while three photographs drift at different depths.
 */
export function BrandIntro() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const split = SplitText.create('.bi-statement', {
          type: 'words',
          autoSplit: true,
          onSplit(self) {
            return gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              {
                opacity: 1,
                stagger: 0.08,
                ease: 'none',
                scrollTrigger: { trigger: '.bi-statement', start: 'top 78%', end: 'bottom 48%', scrub: 0.6 },
              },
            )
          },
        })
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden py-28 md:py-44" aria-labelledby="bi-title">
      <div className="container-x grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <SectionLabel index="01">The House</SectionLabel>
          <p className="t-meta mt-6 hidden text-muted lg:block" data-reveal="fade" data-delay="0.1">
            Est. {site.established}
            <br />
            {site.headquarters.city}, {site.headquarters.region}
          </p>
        </div>
        <div className="lg:col-span-9">
          <h2 id="bi-title" className="sr-only">
            About Vijay Associates
          </h2>
          <p className="bi-statement font-serif text-[clamp(1.9rem,4.1vw,4.3rem)] leading-[1.08] font-light tracking-[-0.02em]">
            For over two decades, we have stood between <em className="italic-accent">vision</em> and{' '}
            <em className="italic-accent">value</em> — guiding families, landowners and builders through life&apos;s most
            consequential property decisions with clarity, discretion and an unwavering sense of trust.
          </p>
        </div>
      </div>

      <div className="container-x relative mt-24 grid grid-cols-12 gap-x-4 md:mt-36">
        {/* Primary image */}
        <div className="relative col-span-9 md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-2">
          <div className="relative aspect-[4/5] overflow-hidden" data-reveal="mask">
            <div className="absolute -inset-y-[12%] inset-x-0" data-speed="-0.12">
              <Img name="interiorStair" sizes="(min-width: 1024px) 40vw, 75vw" width={1080} />
            </div>
          </div>
          {/* Overlapping detail */}
          <div className="absolute -right-[22%] -bottom-[12%] z-10 w-[48%] border-[10px] border-bg md:border-[14px]" data-speed="0.25">
            <div className="relative aspect-square overflow-hidden" data-reveal="mask" data-delay="0.25">
              <Img name="whiteGeometry" sizes="25vw" width={768} />
            </div>
          </div>
        </div>

        <div className="col-span-12 mt-28 flex flex-col justify-between gap-12 md:col-span-4 md:col-start-9 md:mt-0">
          <div className="relative hidden aspect-[3/4] overflow-hidden md:block" data-reveal="mask" data-delay="0.1">
            <div className="absolute -inset-y-[12%] inset-x-0" data-speed="0.1">
              <Img name="towersMono" sizes="30vw" width={960} />
            </div>
          </div>
          <div data-reveal="stagger">
            <p className="t-body-lg">
              Founded in {site.headquarters.city} in {site.established}, Vijay Associates is a real estate consultancy and property
              advisory practice. For {yearsOfPractice} years we have advised on buying and selling property, land transactions,
              residential homes and apartments — and collaborated with developers and builders across India&apos;s growing cities.
            </p>
            <Link to="/about" className="group mt-8 inline-flex items-center gap-4 text-[0.72rem] font-semibold tracking-[0.22em] uppercase" data-cursor="Read">
              <span className="link-line">Our journey since {site.established}</span>
              <ArrowIcon className="transition-transform duration-500 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

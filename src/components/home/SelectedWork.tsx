import { useRef } from 'react'
import { Link } from 'react-router'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { disciplines } from '@/data/content'
import { Img } from '@/components/ui/Img'
import { ArrowIcon, Button } from '@/components/ui/Button'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { useScrollReveals } from '@/components/ui/Reveal'
import { cn } from '@/lib/cn'

/**
 * 04 — Selected work as a horizontal narrative. Vertical scroll drives a
 * pinned filmstrip on desktop; photographs counter-drift inside their frames.
 * On touch devices it becomes a native, snap-scrolling strip.
 */
export function SelectedWork() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.desktop, () => {
        const track = root.current?.querySelector<HTMLElement>('.sw-track')
        if (!track) return
        const distance = () => track.scrollWidth - window.innerWidth
        const move = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.sw-pin',
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        gsap.utils.toArray<HTMLElement>('.sw-card', root.current).forEach((card) => {
          const img = card.querySelector('.sw-img')
          if (img) {
            gsap.fromTo(
              img,
              { xPercent: -10 },
              {
                xPercent: 10,
                ease: 'none',
                scrollTrigger: { trigger: card, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
              },
            )
          }
          gsap.from(card.querySelectorAll('.sw-meta > *'), {
            y: 30,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 1,
            scrollTrigger: { trigger: card, containerAnimation: move, start: 'left 85%' },
          })
        })
        gsap.fromTo('.sw-progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.sw-pin', start: 'top top', end: () => `+=${distance()}`, scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden bg-bg-2" aria-labelledby="sw-title">
      <div className="sw-pin relative lg:h-screen">
        <div className="sw-track no-scrollbar flex snap-x snap-mandatory scroll-px-5 items-stretch gap-5 overflow-x-auto px-5 py-24 sm:scroll-px-[4vw] sm:px-[4vw] lg:h-full lg:snap-none lg:items-center lg:gap-[4vw] lg:overflow-visible lg:py-0 lg:pr-[8vw] lg:pl-[max(4vw,2.5rem)]">
          {/* Intro panel */}
          <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-between gap-10 sm:w-[60vw] lg:h-[74vh] lg:w-[34vw]">
            <div>
              <SectionLabel index="04">Selected Work</SectionLabel>
              <h2 id="sw-title" className="t-h1 mt-8">
                A portfolio of <em className="italic-accent">counsel</em> — not a catalogue.
              </h2>
            </div>
            <div className="max-w-sm">
              <p className="t-body">
                Two decades of land, residential and development advisory — told through the kinds of work we do, rather than
                listings.
              </p>
              <div className="mt-8">
                <Button to="/work" variant="ghost" icon={<ArrowIcon />} cursor="View">
                  View our work
                </Button>
              </div>
              <p className="t-meta mt-10 hidden items-center gap-3 text-muted lg:flex">
                Scroll to explore <ArrowIcon />
              </p>
            </div>
          </div>

          {disciplines.map((d, i) => (
            <Link
              key={d.slug}
              to={`/work#${d.slug}`}
              className={cn(
                'sw-card group flex w-[78vw] shrink-0 snap-start flex-col gap-6 sm:w-[52vw] lg:w-[30vw]',
                i % 2 === 0 ? 'lg:self-start lg:pt-[9vh]' : 'lg:flex-col-reverse lg:self-end lg:pb-[9vh]',
              )}
              data-cursor="View"
              data-cursor-media
            >
              <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:h-[50vh]">
                <div className="sw-img absolute inset-y-0 -inset-x-[12%]">
                  <Img
                    name={d.image}
                    sizes="(min-width:1024px) 34vw, 80vw"
                    width={1080}
                    imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
                  />
                </div>
                <div className="absolute inset-0 bg-charcoal/10 transition-colors duration-700 group-hover:bg-charcoal/0" />
                <span className="t-num absolute top-4 left-5 text-[2.6rem] leading-none text-ivory mix-blend-difference">{d.index}</span>
              </div>
              <div className="sw-meta flex items-start justify-between gap-6">
                <div>
                  <p className="t-eyebrow text-accent-strong">{d.kicker}</p>
                  <h3 className="t-h3 mt-3 transition-colors duration-500 group-hover:text-accent">{d.title}</h3>
                </div>
                <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                  <ArrowIcon />
                </span>
              </div>
            </Link>
          ))}

          {/* Closing panel */}
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-center gap-8 border-l border-line pl-8 sm:w-[46vw] lg:h-[60vh] lg:w-[26vw] lg:pl-[3vw]">
            <p className="font-serif text-[clamp(1.8rem,2.8vw,3rem)] leading-[1.1] font-light">
              Every engagement begins with a <em className="italic-accent">conversation.</em>
            </p>
            <div>
              <Button to="/contact" variant="primary" cursor="Talk">
                Start yours
              </Button>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-[4vw] bottom-8 hidden h-px bg-line lg:block" aria-hidden="true">
          <div className="sw-progress h-full origin-left bg-accent" />
        </div>
      </div>
    </section>
  )
}

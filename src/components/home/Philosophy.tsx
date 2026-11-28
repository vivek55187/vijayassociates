import { useRef } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { philosophy } from '@/data/content'
import { Img } from '@/components/ui/Img'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'

/**
 * 03 — Philosophy. On desktop the section pins and becomes a slow,
 * scroll-driven story: each principle wipes a new photograph into the frame
 * while its title takes the light. On mobile, a calm vertical sequence.
 */
export function Philosophy() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.desktop, () => {
        const n = philosophy.length
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '.ph-pin',
            start: 'top top',
            end: () => `+=${window.innerHeight * (n - 0.4)}`,
            pin: true,
            scrub: 0.9,
            snap: { snapTo: 'labelsDirectional', duration: { min: 0.25, max: 0.9 }, delay: 0.08, ease: 'power2.inOut' },
            invalidateOnRefresh: true,
          },
        })
        tl.addLabel('p0')
        for (let i = 1; i < n; i++) {
          const at = `p${i - 1}+=0.15`
          tl.fromTo(`.ph-img-${i}`, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, at)
            .fromTo(`.ph-img-${i} img`, { scale: 1.35 }, { scale: 1, duration: 1.2, ease: 'power2.out' }, at)
            .to(`.ph-img-${i - 1} img`, { scale: 0.92, yPercent: -6, duration: 1, ease: 'power2.inOut' }, at)
            .to(`.ph-title-${i - 1}`, { opacity: 0.22, duration: 0.6 }, at)
            .fromTo(`.ph-title-${i}`, { opacity: 0.22 }, { opacity: 1, duration: 0.6 }, at)
            .to(`.ph-body-${i - 1}`, { yPercent: -40, autoAlpha: 0, duration: 0.5 }, at)
            .fromTo(`.ph-body-${i}`, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6 }, `${at}+=0.3`)
            .to('.ph-count', { yPercent: -100 * i, duration: 0.8, ease: 'power2.inOut' }, at)
            .addLabel(`p${i}`, '+=0.15')
        }
        tl.fromTo('.ph-progress', { scaleY: 0 }, { scaleY: 1, duration: tl.duration(), ease: 'none' }, 0)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-bg" aria-labelledby="ph-title">
      {/* Desktop: pinned narrative */}
      <div className="ph-pin hidden h-screen items-center lg:flex">
        <div className="container-x grid w-full grid-cols-12 items-center gap-8">
          <div className="col-span-5 flex h-[74vh] flex-col justify-between">
            <div>
              <SectionLabel index="03">Our Philosophy</SectionLabel>
              <Reveal as="h2" id="ph-title" className="t-h2 mt-7 max-w-[16ch]">
                Principles we have kept since <em className="italic-accent">2005.</em>
              </Reveal>
            </div>
            <div className="flex gap-8">
              <div className="relative w-px bg-line" aria-hidden="true">
                <div className="ph-progress absolute inset-0 origin-top bg-accent" />
              </div>
              <ol className="space-y-5">
                {philosophy.map((p, i) => (
                  <li key={p.title} className={`ph-title-${i} flex items-baseline gap-5 ${i === 0 ? '' : 'opacity-[0.22]'}`}>
                    <span className="t-meta text-accent-strong tabular-nums">0{i + 1}</span>
                    <span className="font-serif text-[clamp(1.5rem,2.2vw,2.3rem)] leading-tight">{p.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="col-span-6 col-start-7">
            <div className="relative aspect-[5/6] max-h-[74vh] w-full overflow-hidden">
              {philosophy.map((p, i) => (
                <div
                  key={p.title}
                  className={`ph-img-${i} absolute inset-0 overflow-hidden`}
                  style={{ clipPath: i === 0 ? undefined : 'inset(100% 0% 0% 0%)', zIndex: i }}
                >
                  <Img name={p.image} sizes="45vw" width={1080} />
                </div>
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-charcoal/85 via-charcoal/40 to-transparent p-8 pt-32 text-ivory">
                <div className="flex items-end justify-between gap-8">
                  <div className="relative min-h-[6.5rem] flex-1">
                    {philosophy.map((p, i) => (
                      <p
                        key={p.title}
                        className={`ph-body-${i} absolute bottom-0 left-0 max-w-md text-[1.02rem] leading-relaxed text-ivory/90`}
                        style={i === 0 ? undefined : { opacity: 0, visibility: 'hidden' }}
                      >
                        {p.body}
                      </p>
                    ))}
                  </div>
                  <div className="t-num flex shrink-0 items-end text-[4.5rem] leading-none text-rose-light">
                    <span className="block h-[1em] overflow-hidden">
                      <span className="ph-count block">
                        {philosophy.map((_, i) => (
                          <span key={i} className="block h-[1em]">
                            0{i + 1}
                          </span>
                        ))}
                      </span>
                    </span>
                    <span className="mb-2 ml-2 text-base text-ivory/50">/0{philosophy.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet: vertical sequence */}
      <div className="container-x py-24 lg:hidden">
        <SectionLabel index="03">Our Philosophy</SectionLabel>
        <Reveal as="h2" className="t-h2 mt-7 max-w-[16ch]">
          Principles we have kept since <em className="italic-accent">2005.</em>
        </Reveal>
        <ol className="mt-14 space-y-16">
          {philosophy.map((p, i) => (
            <li key={p.title}>
              <div className="relative aspect-[4/3] overflow-hidden" data-reveal="mask">
                <Img name={p.image} sizes="100vw" width={1080} />
              </div>
              <div className="mt-6 flex gap-5" data-reveal="fade">
                <span className="t-meta pt-2 text-accent-strong">0{i + 1}</span>
                <div>
                  <h3 className="t-h3">{p.title}</h3>
                  <p className="t-body mt-3">{p.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

import { useEffect, useRef } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { PageShell, usePageReady } from '@/components/layout/PageShell'
import { Img } from '@/components/ui/Img'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Achievements } from '@/components/sections/Achievements'
import { Presence } from '@/components/sections/Presence'
import { CtaBanner } from '@/components/sections/CtaBanner'
import { approach, milestones, services } from '@/data/content'
import { site, yearsOfPractice } from '@/config/site'
import { cn } from '@/lib/cn'

export default function About() {
  return (
    <PageShell title="About" tone="plain" description={`Since ${site.established}: the story, philosophy and approach of Vijay Associates.`}>
      <AboutHero />
      <Introduction />
      <Journey />
      <Manifesto />
      <Approach />
      <Achievements index="05" heading={<>Experience, <em className="italic-accent">in numbers.</em></>} />
      <Services />
      <Presence index="07" compact />
      <CtaBanner
        image="duskResidence"
        eyebrow="Your next chapter"
        title={
          <>
            Let&apos;s write the <em className="italic text-rose-light">next chapter</em> together.
          </>
        }
        body="Whether you are buying, selling or developing, every engagement begins with a considered conversation."
        secondary={{ to: '/work', label: 'See our work' }}
      />
    </PageShell>
  )
}

/* ─────────────── Hero: layered photography ─────────────── */

function AboutHero() {
  const root = useRef<HTMLElement>(null)
  const ready = usePageReady()
  const tl = useRef<gsap.core.Timeline | null>(null)
  const readyRef = useRef(ready)
  readyRef.current = ready

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const t = gsap.timeline({ paused: true })
        t.from('.ah-line > span', { yPercent: 118, rotate: 2, transformOrigin: '0% 0%', duration: 1.5, stagger: 0.12, ease: 'va.out' })
          .fromTo('.ah-layer', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, stagger: 0.18, ease: 'va.inOut' }, 0.2)
          .from('.ah-layer img', { scale: 1.4, duration: 2.2, stagger: 0.18, ease: 'va.out' }, 0.2)
          .from('.ah-fade', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.8)
        tl.current = t
        if (readyRef.current) t.play()

        const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to('.ah-depth-1', { yPercent: -18, ease: 'none', scrollTrigger: st })
        gsap.to('.ah-depth-2', { yPercent: -42, ease: 'none', scrollTrigger: st })
        gsap.to('.ah-depth-3', { yPercent: -70, ease: 'none', scrollTrigger: st })
        gsap.to('.ah-title', { yPercent: 25, ease: 'none', scrollTrigger: st })
      })
      mm.add(MQ.desktop, () => {
        const layers = gsap.utils.toArray<HTMLElement>('.ah-tilt')
        const setters = layers.map((el, i) => ({
          x: gsap.quickTo(el, 'x', { duration: 1.4 + i * 0.3, ease: 'power3' }),
          y: gsap.quickTo(el, 'y', { duration: 1.4 + i * 0.3, ease: 'power3' }),
          k: (i + 1) * 9,
        }))
        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5
          const ny = e.clientY / window.innerHeight - 0.5
          setters.forEach((s) => {
            s.x(nx * -s.k)
            s.y(ny * -s.k)
          })
        }
        window.addEventListener('pointermove', move)
        return () => window.removeEventListener('pointermove', move)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    if (ready) tl.current?.play()
  }, [ready])

  return (
    <section ref={root} className="relative overflow-hidden pt-36 pb-24 md:pt-44 md:pb-32" aria-labelledby="ah-title">
      <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="relative z-10 lg:col-span-7">
          <p className="ah-fade t-eyebrow flex items-center gap-4 text-accent-strong">
            About <span className="h-px w-10 bg-accent/50" aria-hidden="true" /> Since {site.established}
          </p>
          <h1 id="ah-title" className="ah-title t-display mt-8">
            <span className="ah-line block overflow-hidden pb-[0.08em]">
              <span className="block">Two decades</span>
            </span>
            <span className="ah-line block overflow-hidden pb-[0.08em]">
              <span className="block pl-[8vw] italic text-accent">of quiet</span>
            </span>
            <span className="ah-line block overflow-hidden pb-[0.08em]">
              <span className="block">conviction.</span>
            </span>
          </h1>
          <p className="ah-fade t-body-lg mt-10 max-w-lg">
            Vijay Associates has spent {yearsOfPractice} years doing one thing with care: helping people make sound, confident
            decisions about property — and the futures built upon it.
          </p>
        </div>

        {/* Layered photography at three depths */}
        <div className="relative h-[70vh] min-h-[460px] lg:col-span-5 lg:h-[78vh]">
          <div className="ah-depth-1 absolute top-0 right-0 h-[78%] w-[72%]">
            <div className="ah-tilt h-full w-full">
              <div className="ah-layer h-full w-full overflow-hidden">
                <Img name="whiteFacade" sizes="(min-width:1024px) 30vw, 70vw" width={1080} />
              </div>
            </div>
          </div>
          <div className="ah-depth-2 absolute bottom-[4%] left-0 z-10 h-[46%] w-[52%] border-[10px] border-bg">
            <div className="ah-tilt h-full w-full">
              <div className="ah-layer h-full w-full overflow-hidden">
                <Img name="blueprint" sizes="(min-width:1024px) 22vw, 50vw" width={768} />
              </div>
            </div>
          </div>
          <div className="ah-depth-3 absolute right-[8%] -bottom-[6%] z-20 h-[26%] w-[30%] border-[8px] border-bg">
            <div className="ah-tilt h-full w-full">
              <div className="ah-layer h-full w-full overflow-hidden">
                <Img name="landSunset" sizes="15vw" width={480} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Introduction ─────────────── */

function Introduction() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  return (
    <section ref={root} className="border-t border-line py-24 md:py-36" aria-labelledby="intro-title">
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <SectionLabel index="01">Who we are</SectionLabel>
        </div>
        <div className="lg:col-span-8 lg:col-start-5">
          <Reveal as="h2" id="intro-title" className="t-h2">
            A consultancy built on <em className="italic-accent">people</em>, not portfolios.
          </Reveal>
          <div className="mt-12 grid gap-10 md:grid-cols-2" data-reveal="stagger">
            <p className="t-body-lg first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:text-accent">
              Vijay Associates began in {site.headquarters.city}, {site.headquarters.region}, in {site.established} with a simple
              conviction: that real estate is, first and always, about people — their homes, their land and the futures they
              are building.
            </p>
            <p className="t-body-lg">
              Today we advise on the buying and selling of property, land transactions, residential homes and apartments, and
              collaborate with developers and builders — from our home city to Lucknow, Delhi, Hyderabad, Mumbai and other major
              Indian cities.
            </p>
          </div>
          <blockquote className="mt-16 border-l border-accent pl-8" data-reveal="fade">
            <p className="font-serif text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.15] font-light italic">
              “Less marketplace. More counsel. Every decision deserves both experience and care.”
            </p>
            <footer className="t-meta mt-5 text-muted">— Our guiding principle</footer>
          </blockquote>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Journey since 2005 (timeline) ─────────────── */

function Journey() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '.jr-spine-fill',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.jr-list', start: 'top 60%', end: 'bottom 60%', scrub: true } },
        )
        gsap.utils.toArray<HTMLElement>('.jr-item').forEach((item) => {
          const mark = item.querySelector('.jr-mark')
          const node = item.querySelector('.jr-node')
          // Scroll-controlled typography: the year grows into focus as it crosses the centre.
          if (mark) {
            gsap.fromTo(
              mark,
              { scale: 0.72, opacity: 0.25 },
              {
                scale: 1,
                opacity: 1,
                ease: 'none',
                transformOrigin: item.dataset.side === 'right' ? '100% 50%' : '0% 50%',
                scrollTrigger: { trigger: item, start: 'top 85%', end: 'top 40%', scrub: true },
              },
            )
          }
          if (node) {
            gsap.from(node, { scale: 0, duration: 0.8, ease: 'back.out(2.4)', scrollTrigger: { trigger: item, start: 'top 60%', once: true } })
          }
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden bg-bg-2 py-24 md:py-40" aria-labelledby="jr-title">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="02">The Journey</SectionLabel>
            <Reveal as="h2" id="jr-title" className="t-h1 mt-7">
              From a single office <em className="italic-accent">to a national presence.</em>
            </Reveal>
          </div>
          <p className="t-body self-end lg:col-span-4 lg:col-start-9" data-reveal="fade">
            Chapters of our story since {site.established}. Dates are shown where verified; the remaining milestones will be
            dated as our archive is completed.
          </p>
        </div>

        <div className="jr-list relative mt-20 md:mt-28">
          {/* spine */}
          <div className="absolute top-0 bottom-0 left-[11px] w-px bg-line md:left-1/2" aria-hidden="true">
            <div className="jr-spine-fill absolute inset-0 origin-top bg-accent" />
          </div>
          <ol>

          {milestones.map((m, i) => {
            const right = i % 2 === 1
            return (
              <li
                key={m.numeral}
                className="jr-item relative grid grid-cols-1 gap-8 pb-20 pl-12 md:grid-cols-2 md:gap-24 md:pb-32 md:pl-0"
                data-side={right ? 'right' : 'left'}
              >
                <span
                  className="jr-node absolute top-3 left-[5px] h-[13px] w-[13px] rounded-full border-2 border-accent bg-bg-2 md:left-1/2 md:-translate-x-1/2"
                  aria-hidden="true"
                />
                <div className={cn('md:pt-0', right ? 'md:order-2 md:pl-4' : 'md:pr-4 md:text-right')}>
                  <p className="jr-mark t-num text-[clamp(4rem,9vw,9rem)] leading-[0.85] text-accent">
                    {m.year ?? <span className="italic">{m.numeral}</span>}
                  </p>
                  <p className="t-meta mt-4 text-muted">
                    Chapter {m.numeral}
                    {!m.year && ' · Date to be added'}
                  </p>
                  <h3 className="t-h3 mt-5">{m.title}</h3>
                  <p className={cn('t-body mt-4 max-w-md', !right && 'md:ml-auto')}>{m.body}</p>
                </div>
                <div className={cn(right ? 'md:order-1 md:pr-4' : 'md:pl-4')}>
                  <div className={cn('relative aspect-[4/3] overflow-hidden md:w-[82%]', right ? 'md:ml-auto' : '')} data-reveal="mask">
                    <Img name={m.image} sizes="(min-width:768px) 38vw, 90vw" width={1080} />
                  </div>
                </div>
              </li>
            )
          })}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Manifesto: scroll-driven type ─────────────── */

const beliefs = [
  { a: 'We believe in', b: 'insight over instinct.' },
  { a: 'We believe in', b: 'clarity over complexity.' },
  { a: 'We believe in', b: 'relationships over transactions.' },
  { a: 'We believe in', b: 'value that endures.' },
]

function Manifesto() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('.mf-row').forEach((row, i) => {
          gsap.fromTo(
            row,
            { xPercent: i % 2 === 0 ? -14 : 14, opacity: 0.12 },
            { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: row, start: 'top 95%', end: 'top 45%', scrub: 0.6 } },
          )
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden py-24 md:py-40" aria-labelledby="mf-title">
      <div className="container-x">
        <SectionLabel index="03">Business Philosophy</SectionLabel>
        <h2 id="mf-title" className="sr-only">
          Our business philosophy
        </h2>
        <ul className="mt-14 space-y-4 md:mt-20 md:space-y-2">
          {beliefs.map((b, i) => (
            <li key={b.b} className={cn('mf-row font-serif leading-[1.02] font-light tracking-[-0.025em]', i % 2 === 1 && 'md:text-right')}>
              <span className="block text-[clamp(1rem,1.4vw,1.25rem)] font-sans font-semibold tracking-[0.24em] text-muted uppercase">
                {b.a}
              </span>
              <span className="block text-[clamp(2.4rem,6.6vw,7rem)]">
                {b.b.split(' ').map((w, j, arr) => (
                  <span key={j} className={j === arr.length - 1 || (j === arr.length - 2 && arr.length > 2) ? 'italic text-accent' : ''}>
                    {w}
                    {j < arr.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ─────────────── Approach to consultancy ─────────────── */

function Approach() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('.ap-step').forEach((step) => {
          gsap.fromTo(
            step.querySelector('.ap-fill'),
            { scaleX: 0 },
            { scaleX: 1, ease: 'none', scrollTrigger: { trigger: step, start: 'top 80%', end: 'top 35%', scrub: true } },
          )
          gsap.from(step.querySelectorAll('.ap-in'), {
            y: 30,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 1.1,
            scrollTrigger: { trigger: step, start: 'top 82%', once: true },
          })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative border-t border-line bg-bg py-24 md:py-40" aria-labelledby="ap-title">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionLabel index="04">Our Approach</SectionLabel>
            <Reveal as="h2" id="ap-title" className="t-h1 mt-7">
              How we <em className="italic-accent">advise.</em>
            </Reveal>
            <p className="t-body mt-7 max-w-sm" data-reveal="fade">
              A considered process, refined over {yearsOfPractice} years — the same care whether the decision is a first home or a
              landmark development.
            </p>
            <div className="relative mt-10 hidden aspect-[4/5] w-[78%] overflow-hidden lg:block" data-reveal="mask">
              <Img name="office" sizes="25vw" width={768} />
            </div>
          </div>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6">
          {approach.map((s, i) => (
            <li key={s.title} className="ap-step group relative grid grid-cols-[auto_1fr] gap-x-8 py-10 md:gap-x-14 md:py-14">
              <span className="absolute inset-x-0 top-0 h-px bg-line" aria-hidden="true">
                <span className="ap-fill absolute inset-0 origin-left bg-accent" />
              </span>
              <span className="ap-in t-num text-[clamp(3rem,5vw,5rem)] leading-none text-accent">0{i + 1}</span>
              <div>
                <h3 className="ap-in t-h2 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">{s.title}</h3>
                <p className="ap-in t-body-lg mt-6 max-w-lg">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ─────────────── What we advise on ─────────────── */

function Services() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  return (
    <section ref={root} className="py-24 md:py-36" aria-labelledby="sv-title">
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionLabel index="06">Expertise</SectionLabel>
          <Reveal as="h2" id="sv-title" className="t-h2 mt-7">
            What we <em className="italic-accent">advise on.</em>
          </Reveal>
        </div>
        <ul className="border-t border-line lg:col-span-7 lg:col-start-6" data-reveal="stagger">
          {services.map((s, i) => (
            <li key={s} className="group flex items-baseline justify-between gap-6 border-b border-line py-5">
              <span className="font-serif text-[clamp(1.5rem,2.4vw,2.3rem)] leading-tight transition-[color,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3 group-hover:text-accent">
                {s}
              </span>
              <span className="t-meta text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

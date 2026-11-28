import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { PageShell, usePageReady } from '@/components/layout/PageShell'
import { Img } from '@/components/ui/Img'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ArrowIcon, Button } from '@/components/ui/Button'
import { ContactChannelList, Pending } from '@/components/ui/ContactChannels'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { MapPlaceholder } from '@/components/ui/MapPlaceholder'
import { projectTitle, signatureProject as P } from '@/data/project'
import { site } from '@/config/site'
import { useSmoothScroll } from '@/providers/SmoothScroll'
import { cn } from '@/lib/cn'

export default function Project() {
  return (
    <PageShell title={`${projectTitle} · Gorakhpur`} tone="image" description={`${projectTitle} — the signature project by Vijay Associates in Gorakhpur, Uttar Pradesh.`}>
      <ProjectHero />
      <ProjectIntro />
      <Gallery />
      <Highlights />
      <Location />
      <Enquire />
    </PageShell>
  )
}

/* ─────────────── Cinematic hero with zoom-through title ─────────────── */

function ProjectHero() {
  const root = useRef<HTMLElement>(null)
  const ready = usePageReady()
  const tl = useRef<gsap.core.Timeline | null>(null)
  const readyRef = useRef(ready)
  readyRef.current = ready
  const { scrollTo } = useSmoothScroll()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const t = gsap.timeline({ paused: true })
        t.fromTo('.ph-media', { scale: 1.35, filter: 'brightness(0.4)' }, { scale: 1.08, filter: 'brightness(1)', duration: 3, ease: 'va.out' })
          .from('.ph-char', { yPercent: 120, duration: 1.4, stagger: 0.05, ease: 'va.out' }, 0.35)
          .from('.ph-fade', { y: 28, autoAlpha: 0, duration: 1.1, stagger: 0.09 }, 0.9)
          .from('.ph-frame-line', { scaleX: 0, duration: 1.6, ease: 'va.inOut', stagger: 0.1 }, 0.6)
        tl.current = t
        if (readyRef.current) t.play()
      })
      // Desktop: pin and zoom through the title into the photograph
      mm.add(MQ.desktop, () => {
        const z = gsap.timeline({
          scrollTrigger: { trigger: '.ph-pin', start: 'top top', end: '+=110%', pin: true, scrub: 1 },
        })
        z.to('.ph-word', { scale: 7, opacity: 0, ease: 'power2.in', duration: 1 }, 0)
          .to('.ph-meta', { autoAlpha: 0, y: -40, duration: 0.4 }, 0)
          .to('.ph-media', { scale: 1, duration: 1 }, 0)
          .to('.ph-shade', { opacity: 0.15, duration: 1 }, 0)
      })
      mm.add(MQ.mobile, () => {
        gsap.to('.ph-media-wrap', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    if (ready) tl.current?.play()
  }, [ready])

  const word = P.city

  return (
    <section ref={root} className="relative bg-charcoal text-ivory" aria-labelledby="ph-title">
      <div className="ph-pin relative h-[100svh] min-h-[620px] overflow-hidden">
        <div className="ph-media-wrap absolute inset-0">
          <div className="ph-media absolute inset-0">
            <Img name={P.hero} priority sizes="100vw" width={1920} />
          </div>
        </div>
        <div className="ph-shade absolute inset-0 bg-charcoal/45" />
        <div className="absolute inset-0 bg-linear-to-t from-charcoal/80 via-transparent to-charcoal/50" />

        {/* architectural frame lines */}
        <div className="ph-frame-line pointer-events-none absolute inset-x-[4vw] top-[16vh] hidden h-px origin-left bg-ivory/25 md:block" aria-hidden="true" />
        <div className="ph-frame-line pointer-events-none absolute inset-x-[4vw] bottom-[18vh] hidden h-px origin-right bg-ivory/25 md:block" aria-hidden="true" />

        <div className="absolute inset-0 flex items-center justify-center">
          <h1 id="ph-title" className="ph-word t-mega text-center will-change-transform" aria-label={`${projectTitle}, ${P.city}`}>
            <span className="flex justify-center overflow-hidden pb-[0.1em]" aria-hidden="true">
              {[...word].map((c, i) => (
                <span key={i} className={cn('ph-char inline-block', i >= Math.ceil(word.length / 2) && 'italic text-rose-light')}>
                  {c}
                </span>
              ))}
            </span>
          </h1>
        </div>

        <div className="ph-meta container-x absolute inset-x-0 top-0 flex h-full flex-col justify-between pt-28 pb-10 md:pt-32">
          <div className="flex items-start justify-between gap-6">
            <p className="ph-fade t-eyebrow flex flex-wrap items-center gap-x-4 gap-y-2 text-ivory/85">
              <span className="whitespace-nowrap">Signature Project</span>
              <span className="h-px w-10 bg-rose" aria-hidden="true" />
              <span className="whitespace-nowrap">{P.status}</span>
            </p>
            <p className="ph-fade t-meta hidden text-right text-ivory/60 md:block">
              {site.headquarters.lat.toFixed(4)}° N
              <br />
              {site.headquarters.lng.toFixed(4)}° E
            </p>
          </div>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="ph-fade t-h3 italic">{projectTitle}</p>
              <p className="ph-fade t-meta mt-3 text-ivory/65">
                {P.city}, {P.region} · Presented by {site.name}
              </p>
            </div>
            <div className="ph-fade flex flex-wrap gap-3">
              <Button variant="rose" icon={<ArrowIcon direction="down" />} onClick={() => scrollTo('#enquire', { offset: -40 })} cursor="Enquire">
                Register interest
              </Button>
              <Button variant="light" onClick={() => scrollTo('#project-intro', { offset: -40 })} cursor="Explore">
                Explore
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Introduction + facts ─────────────── */

function ProjectIntro() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  return (
    <section ref={root} id="project-intro" className="relative py-24 md:py-40" aria-labelledby="pi-title">
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionLabel index="01">The Project</SectionLabel>
        </div>
        <div className="lg:col-span-8">
          <Reveal as="h2" id="pi-title" className="t-h1">
            {P.intro.heading}
          </Reveal>
          <div className="mt-10 grid gap-8 md:grid-cols-2" data-reveal="stagger">
            {P.intro.body.map((p) => (
              <p key={p} className="t-body-lg">
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      <dl className="container-x mt-20 grid grid-cols-2 border-t border-line md:mt-28 md:grid-cols-4" data-reveal="stagger">
        {P.facts.map((f) => (
          <div key={f.label} className="border-b border-line py-7 pr-6 md:border-r md:border-b-0 md:px-6 md:first:pl-0 md:last:border-r-0">
            <dt className="t-eyebrow text-muted">{f.label}</dt>
            <dd className="mt-3 font-serif text-[clamp(1.3rem,1.8vw,1.8rem)] leading-tight">
              {f.value || <Pending className="font-sans text-[0.9rem]">To be announced</Pending>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/* ─────────────── Gallery: draggable filmstrip + lightbox ─────────────── */

function Gallery() {
  const root = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [bounds, setBounds] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const dragging = useRef(false)
  const { lock } = useSmoothScroll()
  useScrollReveals(root)

  useEffect(() => {
    const measure = () => {
      const el = strip.current
      if (!el?.parentElement) return
      setBounds(Math.max(0, el.scrollWidth - el.parentElement.clientWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (strip.current) ro.observe(strip.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const isOpen = open !== null
  useEffect(() => {
    if (!isOpen) return
    lock(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % P.gallery.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + P.gallery.length) % P.gallery.length))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lock(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, lock])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('.gl-item', { xPercent: 30, autoAlpha: 0, duration: 1.4, stagger: 0.1, ease: 'va.out', scrollTrigger: { trigger: '.gl-track', start: 'top 80%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative overflow-hidden bg-bg-2 py-24 md:py-36" aria-labelledby="gl-title">
      <div className="container-x flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="02">Gallery</SectionLabel>
          <Reveal as="h2" id="gl-title" className="t-h1 mt-7">
            A first <em className="italic-accent">glimpse.</em>
          </Reveal>
        </div>
        <p className="t-body max-w-sm" data-reveal="fade">
          Drag to explore, select to enlarge. Imagery is illustrative until official project renders are released.
        </p>
      </div>

      <div className="gl-track mt-14 overflow-hidden pl-[max(1.25rem,4vw)] md:mt-20">
        <motion.div
          ref={strip}
          className="flex w-max cursor-grab gap-4 pr-[4vw] active:cursor-grabbing md:gap-6"
          drag={bounds > 0 ? 'x' : false}
          dragConstraints={{ left: -bounds, right: 0 }}
          dragElastic={0.08}
          dragTransition={{ power: 0.25, timeConstant: 320 }}
          onDragStart={() => (dragging.current = true)}
          onDragEnd={() => setTimeout(() => (dragging.current = false), 60)}
          data-cursor="Drag"
        >
          {P.gallery.map((g, i) => (
            <motion.button
              key={g.image + i}
              type="button"
              layoutId={`gl-${i}`}
              onClick={() => !dragging.current && setOpen(i)}
              className={cn(
                'gl-item group relative shrink-0 overflow-hidden text-left',
                i % 3 === 0 ? 'h-[52vh] w-[78vw] md:w-[42vw]' : i % 3 === 1 ? 'h-[52vh] w-[62vw] md:w-[28vw]' : 'h-[52vh] w-[70vw] md:w-[34vw]',
              )}
              aria-label={`Enlarge image ${i + 1}: ${g.caption}`}
              data-cursor="View"
              data-cursor-media
            >
              <Img name={g.image} sizes="45vw" width={1080} imgClassName="pointer-events-none transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-charcoal/75 to-transparent p-5 pt-16 text-ivory">
                <span className="font-serif text-[1.4rem]">{g.caption}</span>
                <span className="t-meta text-ivory/70">{String(i + 1).padStart(2, '0')}</span>
              </span>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {createPortal(
        <AnimatePresence>
          {open !== null && (
            <motion.div
              key="lightbox"
              className="fixed inset-0 z-[95] flex flex-col bg-charcoal/95 text-ivory backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { delay: 0.15 } }}
              role="dialog"
              aria-modal="true"
              aria-label="Project gallery"
            >
              <div className="container-x flex items-center justify-between py-6">
                <p className="t-meta text-ivory/70">
                  {String(open + 1).padStart(2, '0')} / {String(P.gallery.length).padStart(2, '0')} · {P.gallery[open].caption}
                </p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(null)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/30 transition-colors hover:border-rose hover:text-rose"
                  aria-label="Close gallery"
                  data-cursor="Close"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </button>
              </div>
              <div className="relative flex flex-1 items-center justify-center px-4 pb-8 md:px-24">
                <motion.div layoutId={`gl-${open}`} className="relative h-full max-h-[78vh] w-full max-w-6xl overflow-hidden" transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}>
                  <Img name={P.gallery[open].image} sizes="90vw" width={1920} />
                </motion.div>
                <button
                  type="button"
                  onClick={() => setOpen((i) => (i === null ? i : (i - 1 + P.gallery.length) % P.gallery.length))}
                  className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full border border-ivory/30 bg-charcoal/40 transition-colors hover:border-rose hover:text-rose md:left-8"
                  aria-label="Previous image"
                >
                  <ArrowIcon direction="left" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen((i) => (i === null ? i : (i + 1) % P.gallery.length))}
                  className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full border border-ivory/30 bg-charcoal/40 transition-colors hover:border-rose hover:text-rose md:right-8"
                  aria-label="Next image"
                >
                  <ArrowIcon />
                </button>
              </div>
              <p className="t-meta pb-6 text-center text-[0.6rem] text-ivory/50">Illustrative imagery · Use ← → to navigate</p>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  )
}

/* ─────────────── Development highlights ─────────────── */

function Highlights() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('.hl-card', {
          yPercent: 25,
          autoAlpha: 0,
          rotateX: -12,
          transformOrigin: '50% 0%',
          duration: 1.4,
          stagger: 0.12,
          ease: 'va.out',
          scrollTrigger: { trigger: '.hl-grid', start: 'top 80%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative py-24 md:py-40" aria-labelledby="hl-title">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="03">Development Highlights</SectionLabel>
            <Reveal as="h2" id="hl-title" className="t-h1 mt-7">
              Considered in <em className="italic-accent">every detail.</em>
            </Reveal>
          </div>
          <p className="t-body self-end lg:col-span-4 lg:col-start-9" data-reveal="fade">
            Verified specifications, approvals and amenities will be published here at launch. Nothing is shown until it is
            confirmed.
          </p>
        </div>

        <ul className="hl-grid mt-16 grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4 [perspective:1200px]">
          {P.highlights.map((h, i) => (
            <li key={h.title} className="hl-card group relative flex min-h-[20rem] flex-col justify-between overflow-hidden bg-bg p-8">
              <span className="absolute inset-x-0 bottom-0 h-0 bg-bg-2 transition-[height] duration-700 ease-[var(--ease-out-expo)] group-hover:h-full" aria-hidden="true" />
              <span className="relative t-num text-[3.4rem] leading-none text-accent">0{i + 1}</span>
              <div className="relative">
                <h3 className="t-h3">{h.title}</h3>
                <p className="t-body mt-4">{h.body || <Pending>Details will be shared upon official release.</Pending>}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ─────────────── Location ─────────────── */

function Location() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  const embed = P.location.mapEmbedUrl

  return (
    <section ref={root} className="relative border-t border-line bg-bg-2 py-24 md:py-36" aria-labelledby="lc-title">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel index="04">Location</SectionLabel>
          <Reveal as="h2" id="lc-title" className="t-h1 mt-7">
            {P.city}, <em className="italic-accent">{P.region}.</em>
          </Reveal>
          <p className="t-body-lg mt-8 max-w-md" data-reveal="fade">
            The city where Vijay Associates was founded in {site.established}. The precise site address and neighbourhood details
            will be shared with registered enquiries and published at launch.
          </p>
          <dl className="mt-10 border-t border-line" data-reveal="stagger">
            <div className="flex justify-between gap-6 border-b border-line py-4">
              <dt className="t-meta text-muted">Site address</dt>
              <dd className="text-right">{P.location.address || <Pending>To be announced</Pending>}</dd>
            </div>
            <div className="flex justify-between gap-6 border-b border-line py-4">
              <dt className="t-meta text-muted">City coordinates</dt>
              <dd className="text-right tabular-nums">
                {site.headquarters.lat.toFixed(4)}° N, {site.headquarters.lng.toFixed(4)}° E
              </dd>
            </div>
            {P.location.notes.map((n) => (
              <div key={n} className="border-b border-line py-4">
                {n}
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6 lg:col-start-7" data-reveal="fade">
          {embed ? (
            <div className="relative aspect-[4/3] overflow-hidden border border-line">
              <iframe
                title={`Map — ${projectTitle}`}
                src={embed}
                className="absolute inset-0 h-full w-full grayscale-[0.4]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : (
            <MapPlaceholder label="Project site map" note="The map will appear here once the verified site location is configured." />
          )}
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Enquiry ─────────────── */

function Enquire() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  return (
    <section ref={root} id="enquire" className="relative py-24 md:py-40" aria-labelledby="eq-title">
      <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel index="05">Register Interest</SectionLabel>
          <Reveal as="h2" id="eq-title" className="t-h1 mt-7">
            Be the first <em className="italic-accent">to know.</em>
          </Reveal>
          <p className="t-body-lg mt-8 max-w-md" data-reveal="fade">
            Register your interest to receive the official project presentation as soon as verified details are released — or
            speak with us directly.
          </p>
          <ContactChannelList subject={`Enquiry — ${projectTitle}`} className="mt-12" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7" data-reveal="fade">
          <EnquiryForm source={projectTitle} />
        </div>
      </div>
    </section>
  )
}

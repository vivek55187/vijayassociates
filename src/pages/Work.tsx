import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { PageShell, usePageReady } from '@/components/layout/PageShell'
import { Img } from '@/components/ui/Img'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ArrowIcon } from '@/components/ui/Button'
import { CtaBanner } from '@/components/sections/CtaBanner'
import { disciplines, type Discipline } from '@/data/content'
import { fetchProjects, type Project } from '@/lib/api'
import { ScrollTrigger } from '@/lib/gsap'
import { Monogram } from '@/components/brand/Monogram'
import { Button } from '@/components/ui/Button'
import { useSmoothScroll } from '@/providers/SmoothScroll'
import { cn } from '@/lib/cn'

export default function Work() {
  return (
    <PageShell title="Our Work" tone="plain" description="Selected work in land consultancy, residential advisory, builder collaborations and development advisory.">
      <WorkHero />
      {disciplines.map((d, i) => (
        <DisciplineChapter key={d.slug} d={d} flip={i % 2 === 1} />
      ))}
      <SavedProjects />
      <CtaBanner
        image="amberGlass"
        eyebrow="Begin an engagement"
        title={
          <>
            Your property, <em className="italic text-rose-light">our counsel.</em>
          </>
        }
        body="Share your requirement and we will respond with the clarity two decades of practice affords."
        secondary={{ to: '/gorakhpur', label: 'Gorakhpur project' }}
      />
    </PageShell>
  )
}

/* ─────────────── Hero: type + expanding accordion gallery ─────────────── */

function WorkHero() {
  const root = useRef<HTMLElement>(null)
  const ready = usePageReady()
  const tl = useRef<gsap.core.Timeline | null>(null)
  const readyRef = useRef(ready)
  readyRef.current = ready
  const [open, setOpen] = useState(0)
  const { scrollTo } = useSmoothScroll()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const t = gsap.timeline({ paused: true })
        t.from('.wh-line > span', { yPercent: 118, duration: 1.5, stagger: 0.12, ease: 'va.out' })
          .from('.wh-panel', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, stagger: 0.08, ease: 'va.inOut' }, 0.3)
          .from('.wh-fade', { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.7)
        tl.current = t
        if (readyRef.current) t.play()
        gsap.to('.wh-title', {
          xPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    if (ready) tl.current?.play()
  }, [ready])

  return (
    <section ref={root} className="relative overflow-hidden pt-36 pb-20 md:pt-44 md:pb-28" aria-labelledby="wh-title">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h1 id="wh-title" className="wh-title t-mega">
            <span className="wh-line block overflow-hidden pb-[0.06em]">
              <span className="block">Selected</span>
            </span>
            <span className="wh-line block overflow-hidden pb-[0.06em]">
              <span className="block pl-[10vw] italic text-accent">Work</span>
            </span>
          </h1>
          <div className="max-w-sm pb-4">
            <p className="wh-fade t-eyebrow text-accent-strong">A portfolio of counsel</p>
            <p className="wh-fade t-body-lg mt-5">
              Not a catalogue of listings — a record of the kinds of work we do, and how we do them. Detailed case studies are being
              prepared.
            </p>
          </div>
        </div>

        {/* Accordion gallery — hover (or focus) to open a discipline */}
        <div className="mt-16 hidden h-[62vh] min-h-[420px] gap-2 md:flex" role="list">
          {disciplines.map((d, i) => {
            const active = open === i
            return (
              <button
                key={d.slug}
                type="button"
                role="listitem"
                onPointerEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                onClick={() => scrollTo(`#${d.slug}`, { offset: -90 })}
                aria-label={`${d.title} — jump to section`}
                className="wh-panel group relative overflow-hidden text-left text-ivory transition-[flex-grow] duration-[1.1s] ease-[var(--ease-out-expo)]"
                style={{ flexGrow: active ? 5 : 1, flexBasis: 0 }}
                data-cursor="Explore"
                data-cursor-media
              >
                <Img
                  name={d.image}
                  sizes="60vw"
                  width={1440}
                  className="absolute inset-0"
                  imgClassName={cn('transition-[transform,filter] duration-[1.4s] ease-[var(--ease-out-expo)]', active ? 'scale-100 grayscale-0' : 'scale-110 grayscale')}
                />
                <span className={cn('absolute inset-0 bg-linear-to-t from-charcoal/90 via-charcoal/30 to-charcoal/10 transition-opacity duration-700', active ? 'opacity-100' : 'opacity-80')} />
                <span className="t-num absolute top-5 left-5 text-[1.8rem] leading-none">{d.index}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute bottom-6 left-4 rotate-180 font-serif text-[1.35rem] leading-none whitespace-nowrap transition-opacity duration-500 [writing-mode:vertical-rl]',
                    active ? 'opacity-0' : 'opacity-100 delay-300',
                  )}
                >
                  {d.title}
                </span>
                <span
                  className={cn(
                    'absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 transition-all delay-200 duration-700 ease-[var(--ease-out-expo)]',
                    active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
                  )}
                >
                  <span>
                    <span className="t-eyebrow block text-ivory/75">{d.kicker}</span>
                    <span className="t-h2 mt-3 block">{d.title}</span>
                  </span>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ivory/50">
                    <ArrowIcon direction="down" />
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {/* Mobile index */}
        <ul className="mt-14 border-t border-line md:hidden">
          {disciplines.map((d) => (
            <li key={d.slug} className="border-b border-line">
              <a href={`#${d.slug}`} onClick={(e) => (e.preventDefault(), scrollTo(`#${d.slug}`, { offset: -80 }))} className="flex items-baseline gap-5 py-5">
                <span className="t-meta text-accent-strong">{d.index}</span>
                <span className="font-serif text-[1.8rem] leading-none">{d.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ─────────────── Discipline chapters ─────────────── */

function DisciplineChapter({ d, flip }: { d: Discipline; flip: boolean }) {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo('.dc-index', { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
        gsap.fromTo('.dc-detail', { yPercent: 18 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id={d.slug} className="relative scroll-mt-24 overflow-hidden border-t border-line py-24 md:py-36" aria-labelledby={`${d.slug}-title`}>
      <span
        className={cn(
          'dc-index t-num pointer-events-none absolute top-10 text-[clamp(10rem,30vw,30rem)] leading-none text-fg opacity-[0.04] select-none',
          flip ? 'left-[2vw]' : 'right-[2vw]',
        )}
        aria-hidden="true"
      >
        {d.index}
      </span>
      <div className="container-x relative grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
        <div className={cn('relative lg:col-span-7', flip && 'lg:order-2 lg:col-start-6')}>
          <div className="img-hover relative aspect-[4/3] overflow-hidden" data-reveal="mask" data-cursor-media>
            <div className="absolute -inset-y-[10%] inset-x-0" data-speed="-0.12">
              <Img name={d.image} sizes="(min-width:1024px) 58vw, 100vw" width={1440} />
            </div>
          </div>
          <div
            className={cn(
              'dc-detail absolute -bottom-16 z-10 hidden w-[38%] border-[12px] border-bg md:block',
              flip ? '-left-10' : '-right-10',
            )}
          >
            <div className="relative aspect-[4/5] overflow-hidden" data-reveal="mask" data-delay="0.2">
              <Img name={d.detail} sizes="22vw" width={768} />
            </div>
          </div>
        </div>
        <div className={cn('lg:col-span-4', flip ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-9')}>
          <SectionLabel index={d.index}>{d.kicker}</SectionLabel>
          <Reveal as="h2" id={`${d.slug}-title`} className="t-h1 mt-7">
            {d.title}
          </Reveal>
          <p className="t-body-lg mt-7" data-reveal="fade">
            {d.summary}
          </p>
          <ul className="mt-9 border-t border-line" data-reveal="stagger">
            {d.scope.map((s) => (
              <li key={s} className="flex items-center gap-4 border-b border-line py-3.5 text-[0.95rem]">
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}


/* ─────────────── Projects saved in the admin panel (PHP + MySQL) ─────────────── */

type LoadState = 'loading' | 'ready' | 'empty'

/** Loads projects from backend/api/get-projects.php. Only real saved data is shown. */
function useSavedProjects() {
  const [state, setState] = useState<LoadState>('loading')
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    let cancelled = false
    fetchProjects().then((result) => {
      if (cancelled) return
      if (result.ok && result.projects.length > 0) {
        setProjects(result.projects)
        setState('ready')
      } else {
        // No projects yet, or the backend is not reachable: show the empty state — never sample data.
        if (!result.ok && import.meta.env.DEV) console.info('[projects]', result.message)
        setState('empty')
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  // The page grew or shrank — let ScrollTrigger re-measure the sections below.
  useEffect(() => {
    if (state !== 'loading') requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [state])

  return { state, projects }
}

function ProjectImage({ project, className, sizes }: { project: Project; className?: string; sizes?: string }) {
  const [loaded, setLoaded] = useState(false)
  if (!project.image_url) {
    return (
      <span className={cn('flex h-full w-full items-center justify-center bg-bg-3 text-accent', className)}>
        <Monogram className="h-12 w-auto opacity-60" aria-hidden="true" />
      </span>
    )
  }
  return (
    <span className={cn('block h-full w-full overflow-hidden bg-bg-3', className)}>
      <img
        src={project.image_url}
        alt={project.title}
        sizes={sizes}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        className={cn(
          'h-full w-full object-cover transition-[opacity,transform,filter] duration-[1.2s] ease-[var(--ease-out-expo)]',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
    </span>
  )
}

function SavedProjects() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  const { state, projects } = useSavedProjects()
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const { lock } = useSmoothScroll()
  const opener = useRef<HTMLButtonElement | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const count = projects.length

  const isOpen = openIdx !== null
  useEffect(() => {
    if (!isOpen) return
    lock(true)
    const t = window.setTimeout(() => closeBtn.current?.focus(), 50)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null)
      if (e.key === 'ArrowRight') setOpenIdx((i) => (i === null ? i : (i + 1) % count))
      if (e.key === 'ArrowLeft') setOpenIdx((i) => (i === null ? i : (i - 1 + count) % count))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lock(false)
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      opener.current?.focus({ preventScroll: true })
    }
  }, [isOpen, lock, count])

  const current = openIdx !== null ? projects[openIdx] : null

  return (
    <section ref={root} className="relative bg-bg-2 py-24 md:py-36" aria-labelledby="pj-title" aria-busy={state === 'loading'}>
      <div className="container-x">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel index="06">Projects</SectionLabel>
            <Reveal as="h2" id="pj-title" className="t-h1 mt-7 max-w-[14ch]">
              From our <em className="italic-accent">portfolio.</em>
            </Reveal>
          </div>
          <p className="t-body max-w-sm" data-reveal="fade">
            Projects are published here by our team as they are documented — each one a real engagement, shown as it is.
          </p>
        </div>

        {state === 'loading' && (
          <ul className="mt-16 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <li key={i}>
                <div className="aspect-[4/5] animate-pulse bg-bg-3" />
                <div className="mt-5 h-6 w-2/3 animate-pulse bg-bg-3" />
                <div className="mt-3 h-3 w-1/3 animate-pulse bg-bg-3" />
              </li>
            ))}
          </ul>
        )}

        {state === 'empty' && (
          <motion.div
            className="mt-16 flex flex-col items-start gap-8 border border-line px-7 py-14 md:flex-row md:items-center md:justify-between md:px-14"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-start gap-7">
              <Monogram tone="gradient" className="mt-1 h-12 w-auto shrink-0" aria-hidden="true" />
              <div>
                <p className="font-serif text-[clamp(1.7rem,2.6vw,2.6rem)] leading-tight">
                  Our portfolio is being <em className="italic-accent">curated.</em>
                </p>
                <p className="t-body mt-3 max-w-lg">
                  Verified projects will appear here as they are published. To discuss our past work in the meantime, speak with us
                  directly.
                </p>
              </div>
            </div>
            <Button to="/contact" variant="ghost" icon={<ArrowIcon />} cursor="Talk">
              Speak with us
            </Button>
          </motion.div>
        )}

        {state === 'ready' && (
          <ul className="mt-16 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <motion.li
                key={p.id}
                className={cn(i % 3 === 1 && 'lg:mt-20', i % 3 === 2 && 'lg:mt-8')}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 1.1, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  onClick={(ev) => {
                    opener.current = ev.currentTarget
                    setOpenIdx(i)
                  }}
                  className="group block w-full text-left"
                  data-cursor="Open"
                  data-cursor-media
                  aria-haspopup="dialog"
                >
                  <motion.div layoutId={`pj-img-${p.id}`} className="relative aspect-[4/5] overflow-hidden">
                    <ProjectImage
                      project={p}
                      sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw"
                      className="[&_img]:grayscale-[0.5] [&_img]:group-hover:scale-[1.06] [&_img]:group-hover:grayscale-0"
                    />
                    <span className="absolute inset-0 bg-charcoal/0 transition-colors duration-700 group-hover:bg-charcoal/20" />
                    <span className="absolute right-4 bottom-4 flex h-12 w-12 translate-y-3 items-center justify-center rounded-full bg-ivory text-charcoal opacity-0 transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowIcon direction="up-right" />
                    </span>
                  </motion.div>
                  <div className="mt-5 flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-[1.65rem] leading-tight transition-colors duration-500 group-hover:text-accent">{p.title}</h3>
                    <span className="t-meta shrink-0 text-muted">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  {p.location && <p className="t-meta mt-2 text-muted">{p.location}</p>}
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      {createPortal(
        <AnimatePresence>
          {current && openIdx !== null && (
            <motion.div
              key="pj-dialog"
              className="fixed inset-0 z-[95] flex items-center justify-center p-4 md:p-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.1 } }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="pj-dialog-title"
            >
              <button type="button" aria-label="Close" className="absolute inset-0 bg-charcoal/85 backdrop-blur-md" onClick={() => setOpenIdx(null)} />
              <div className="relative grid max-h-full w-full max-w-6xl grid-cols-1 overflow-y-auto bg-bg md:grid-cols-2">
                <motion.div
                  layoutId={`pj-img-${current.id}`}
                  className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[70vh]"
                  transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
                >
                  <ProjectImage project={current} sizes="50vw" className="absolute inset-0" />
                </motion.div>
                <motion.div
                  className="flex flex-col justify-between gap-10 p-8 md:p-12"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] } }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="t-eyebrow text-accent-strong">Project</p>
                      <button
                        ref={closeBtn}
                        type="button"
                        onClick={() => setOpenIdx(null)}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong transition-colors hover:border-accent hover:text-accent"
                        aria-label="Close project"
                        data-cursor="Close"
                      >
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.3" />
                        </svg>
                      </button>
                    </div>
                    <h3 id="pj-dialog-title" className="t-h2 mt-8">
                      {current.title}
                    </h3>
                    {current.location && <p className="t-meta mt-4 text-muted">{current.location}</p>}
                    {current.description && <p className="t-body-lg mt-8 whitespace-pre-line">{current.description}</p>}
                  </div>
                  {count > 1 && (
                    <div className="flex items-center justify-between border-t border-line pt-6">
                      <button
                        type="button"
                        onClick={() => setOpenIdx((i) => (i === null ? i : (i - 1 + count) % count))}
                        className="group inline-flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.2em] uppercase"
                      >
                        <ArrowIcon direction="left" /> Previous
                      </button>
                      <span className="t-meta text-muted">
                        {String(openIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenIdx((i) => (i === null ? i : (i + 1) % count))}
                        className="group inline-flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.2em] uppercase"
                      >
                        Next <ArrowIcon />
                      </button>
                    </div>
                  )}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { PageShell, usePageReady } from '@/components/layout/PageShell'
import { ContactChannelList, Pending } from '@/components/ui/ContactChannels'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { Img } from '@/components/ui/Img'
import { ArrowIcon, Button } from '@/components/ui/Button'
import { contactDisplay } from '@/lib/contact'
import { site } from '@/config/site'

export default function Contact() {
  return (
    <PageShell title="Contact" tone="plain" description="Contact Vijay Associates — call, WhatsApp, email or visit our office in Gorakhpur.">
      <ContactHero />
      <ContactBody />
      <Office />
    </PageShell>
  )
}

function ContactHero() {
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
        t.from('.ch-line > span', { yPercent: 118, rotate: 2, transformOrigin: '0% 0%', duration: 1.5, stagger: 0.11, ease: 'va.out' })
          .fromTo('.ch-img', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50% at 50% 50%)', duration: 1.8, ease: 'va.inOut' }, 0.3)
          .from('.ch-img img', { scale: 1.4, duration: 2.2, ease: 'va.out' }, 0.3)
          .from('.ch-fade', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.8)
        tl.current = t
        if (readyRef.current) t.play()
        gsap.to('.ch-img', { rotate: 30, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useEffect(() => {
    if (ready) tl.current?.play()
  }, [ready])

  return (
    <section ref={root} className="relative overflow-hidden pt-36 pb-16 md:pt-44 md:pb-24" aria-labelledby="ch-title">
      <div className="container-x relative">
        <p className="ch-fade t-eyebrow flex items-center gap-4 text-accent-strong">
          Contact <span className="h-px w-10 bg-accent/50" aria-hidden="true" /> {site.headquarters.city}
        </p>
        <h1 id="ch-title" className="t-display relative z-10 mt-8">
          <span className="ch-line block overflow-hidden pb-[0.08em]">
            <span className="block">Every great journey</span>
          </span>
          <span className="ch-line block overflow-hidden pb-[0.08em]">
            <span className="block md:pl-[12vw]">
              begins with <em className="italic text-accent">a</em>
            </span>
          </span>
          <span className="ch-line block overflow-hidden pb-[0.08em]">
            <span className="block italic text-accent">conversation.</span>
          </span>
        </h1>
        <div className="ch-img absolute top-6 right-[4vw] hidden aspect-square w-[22vw] max-w-[340px] overflow-hidden rounded-full lg:block" aria-hidden="true">
          <Img name="interiorWarm" sizes="22vw" width={768} />
        </div>
        <p className="ch-fade t-body-lg mt-10 max-w-xl">
          Whether you are buying, selling, developing or simply exploring — we would be glad to listen. Reach us directly, or
          share a few details and we will respond personally.
        </p>
      </div>
    </section>
  )
}

function ContactBody() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  return (
    <section ref={root} className="relative border-t border-line py-20 md:py-28" aria-label="Contact options">
      <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel index="01">Direct</SectionLabel>
          <h2 className="t-h2 mt-7" data-reveal="fade">
            Speak with us.
          </h2>
          <ContactChannelList className="mt-10" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <SectionLabel index="02">Write</SectionLabel>
          <h2 className="t-h2 mt-7" data-reveal="fade">
            Send an enquiry.
          </h2>
          <div className="mt-8" data-reveal="fade">
            <EnquiryForm source="Contact" />
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Interactive Google Map of the office (address-based embed, no API key).
 * Until the iframe has loaded — or if it is blocked — the visitor still
 * sees the address and a link to open it in Google Maps.
 */
function OfficeMap() {
  const [loaded, setLoaded] = useState(false)
  const address = contactDisplay.address()?.join(', ') ?? ''
  return (
    <figure className="m-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-line bg-bg-3 sm:aspect-[16/11]">
        {/* Fallback layer, visible until the map paints over it */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center" aria-hidden={loaded}>
          <span className="t-eyebrow text-accent-strong">Loading map…</span>
          <p className="max-w-xs font-serif text-[1.3rem] leading-snug">{address}</p>
          <a href={site.office.mapLink} target="_blank" rel="noopener noreferrer" className="link-line text-[0.72rem] font-semibold tracking-[0.22em] uppercase">
            View on Google Maps
          </a>
        </div>
        <iframe
          title={`Map showing the Vijay Associates office — ${address}`}
          src={site.office.mapEmbedUrl}
          className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          onLoad={() => setLoaded(true)}
        />
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[0.82rem] text-muted">
        <span>{address}</span>
        <a href={site.office.mapLink} target="_blank" rel="noopener noreferrer" className="link-line">
          Map not loading? Open in Google Maps ↗
        </a>
      </figcaption>
    </figure>
  )
}

function Office() {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  const address = contactDisplay.address()
  return (
    <section ref={root} className="relative bg-bg-2 py-20 md:py-32" aria-labelledby="of-title">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionLabel index="03">Visit</SectionLabel>
          <Reveal as="h2" id="of-title" className="t-h1 mt-7">
            Our <em className="italic-accent">office.</em>
          </Reveal>
          <dl className="mt-10 space-y-7" data-reveal="stagger">
            <div>
              <dt className="t-eyebrow text-muted">Headquarters</dt>
              <dd className="mt-2 font-serif text-[1.6rem] leading-snug">
                {site.headquarters.city}, {site.headquarters.region}
              </dd>
            </div>
            <div>
              <dt className="t-eyebrow text-muted">Address</dt>
              <dd className="mt-2 leading-relaxed">
                {address ? address.map((l) => <span key={l} className="block">{l}</span>) : <Pending>Office address to be configured</Pending>}
              </dd>
            </div>
            {site.office.hours && (
              <div>
                <dt className="t-eyebrow text-muted">Hours</dt>
                <dd className="mt-2">{site.office.hours}</dd>
              </div>
            )}
          </dl>
          <div className="mt-10 flex flex-wrap gap-3" data-reveal="fade">
            <Button href={site.office.directionsLink} variant="primary" icon={<ArrowIcon direction="up-right" />} cursor="Route">
              Get directions
            </Button>
            <Button href={site.office.mapLink} variant="ghost" cursor="Map">
              View on Google Maps
            </Button>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6" data-reveal="fade">
          <OfficeMap />
        </div>
      </div>
    </section>
  )
}

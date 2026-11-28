import { useRef } from 'react'
import { Link } from 'react-router'
import { Marquee } from '@/components/ui/Marquee'
import { Reveal, useScrollReveals } from '@/components/ui/Reveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Magnetic } from '@/components/ui/Magnetic'
import { ArrowIcon } from '@/components/ui/Button'
import { getChannels } from '@/components/ui/ContactChannels'
import { cn } from '@/lib/cn'

/** 07 — The invitation. A velocity-reactive marquee and one decisive call to action. */
export function ContactInvite({ index = '07' }: { index?: string }) {
  const root = useRef<HTMLElement>(null)
  useScrollReveals(root)
  const channels = getChannels().filter((c) => c.key !== 'visit')

  return (
    <section ref={root} className="relative overflow-hidden bg-bg pt-24 pb-28 md:pt-36 md:pb-40" aria-labelledby="ci-title">
      <Marquee className="border-y border-line py-6 md:py-8" duration={34}>
        {['Let’s begin', 'a conversation', 'Where vision', 'meets value'].map((t, i) => (
          <span key={t} className="flex items-center">
            <span
              className={cn(
                'px-[3vw] font-serif text-[clamp(3.2rem,9vw,9rem)] leading-none font-light whitespace-nowrap',
                i % 2 === 1 ? 'text-accent italic' : 'text-transparent [-webkit-text-stroke:1px_var(--fg)]',
              )}
            >
              {t}
            </span>
            <svg viewBox="0 0 20 20" className="h-5 w-5 text-accent md:h-7 md:w-7" aria-hidden="true">
              <path d="M10 0 12 8 20 10 12 12 10 20 8 12 0 10 8 8Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </Marquee>

      <div className="container-x mt-20 grid grid-cols-1 items-end gap-14 md:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionLabel index={index}>Contact</SectionLabel>
          <Reveal as="h2" id="ci-title" className="t-h1 mt-8 max-w-[15ch]">
            Every great journey begins with a <em className="italic-accent">conversation.</em>
          </Reveal>
          <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-4" data-reveal="stagger">
            {channels.map((c) =>
              c.href ? (
                <li key={c.key}>
                  <a
                    href={c.href}
                    className="group inline-flex items-center gap-3 text-[0.72rem] font-semibold tracking-[0.22em] uppercase"
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span className="link-line">{c.action}</span>
                    <ArrowIcon direction="up-right" className="text-accent" />
                  </a>
                </li>
              ) : (
                <li key={c.key} className="t-meta inline-flex items-center gap-2 text-muted" title={`${c.placeholder} not configured yet`}>
                  <span className="h-1 w-1 rounded-full bg-accent/70" aria-hidden="true" />
                  {c.label} — coming soon
                </li>
              ),
            )}
          </ul>
        </div>

        <div className="flex lg:col-span-4 lg:col-start-9 lg:justify-end" data-reveal="fade">
          <Magnetic strength={0.28}>
            <Link
              to="/contact"
              className="group relative flex h-48 w-48 items-center justify-center rounded-full bg-accent text-accent-ink md:h-60 md:w-60"
              data-cursor="Talk"
            >
              <span
                className="absolute inset-0 scale-0 rounded-full bg-fg transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-100"
                aria-hidden="true"
              />
              <span data-magnetic-inner className="relative flex flex-col items-center gap-3 transition-colors duration-500 group-hover:text-bg">
                <ArrowIcon direction="up-right" className="h-6 w-6" />
                <span className="text-[0.7rem] font-semibold tracking-[0.24em] uppercase">Let&apos;s Connect</span>
              </span>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}

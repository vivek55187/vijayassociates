import type { ReactNode } from 'react'
import { contactDisplay, contactLinks } from '@/lib/contact'
import { site } from '@/config/site'
import { cn } from '@/lib/cn'
import { ArrowIcon } from './Button'

type Channel = {
  key: 'phone' | 'whatsapp' | 'email' | 'visit'
  label: string
  value: string | null
  placeholder: string
  href: string | null
  action: string
  external?: boolean
}

export function getChannels(subject = 'Enquiry — Vijay Associates'): Channel[] {
  const address = contactDisplay.address()
  return [
    {
      key: 'phone',
      label: 'Call',
      value: contactDisplay.phone(),
      placeholder: 'Business phone',
      href: contactLinks.tel(),
      action: 'Call now',
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      value: contactDisplay.whatsapp(),
      placeholder: 'WhatsApp number',
      href: contactLinks.whatsapp(),
      action: 'Start a chat',
      external: true,
    },
    {
      key: 'email',
      label: 'Email',
      value: contactDisplay.email(),
      placeholder: 'Official email',
      href: contactLinks.mail(subject),
      action: 'Write to us',
    },
    {
      key: 'visit',
      label: 'Visit',
      value: address ? address.join(', ') : null,
      placeholder: 'Office address',
      href: site.office.directionsLink || site.office.mapLink || null,
      action: 'Get directions',
      external: true,
    },
  ]
}

/** Placeholder chip for details that have not been configured yet. */
export function Pending({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <span className="h-1 w-1 rounded-full bg-accent/70" aria-hidden="true" />
      <span>{children}</span>
      <span className="sr-only">(to be announced)</span>
    </span>
  )
}

/** Compact list used in the menu and footer. */
export function ContactQuickLinks({ className }: { className?: string }) {
  const channels = getChannels().filter((c) => c.key !== 'visit')
  return (
    <ul className={cn('space-y-2.5', className)}>
      {channels.map((c) => (
        <li key={c.key} className="flex items-baseline gap-4">
          <span className="t-meta w-24 shrink-0 text-muted">{c.label}</span>
          {c.href ? (
            <a
              href={c.href}
              className="link-line text-[0.95rem]"
              {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {c.value}
            </a>
          ) : (
            <Pending className="text-[0.9rem]">{c.placeholder} — to be added</Pending>
          )}
        </li>
      ))}
    </ul>
  )
}

/** Large editorial rows used on the contact page and in enquiry sections. */
export function ContactChannelList({ subject, className }: { subject?: string; className?: string }) {
  const channels = getChannels(subject)
  return (
    <ul className={cn('border-t border-line', className)}>
      {channels.map((c, i) => {
        const inner = (
          <>
            <span className="t-meta w-10 shrink-0 pt-2 text-accent-strong tabular-nums">0{i + 1}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="t-eyebrow text-muted">{c.label}</span>
              <span
                className={cn(
                  'font-serif text-[clamp(1.3rem,1.9vw,1.9rem)] leading-tight',
                  c.key === 'email' ? '[overflow-wrap:anywhere]' : c.key === 'visit' ? 'break-words' : 'whitespace-nowrap',
                )}
              >
                {c.value ?? <Pending className="font-sans text-base">{c.placeholder} — to be configured</Pending>}
              </span>
            </span>
            <span
              className={cn(
                'mt-2 hidden shrink-0 items-center gap-3 text-[0.68rem] font-semibold tracking-[0.2em] uppercase sm:flex',
                c.href ? 'text-fg' : 'text-muted/60',
              )}
            >
              <span className="hidden xl:inline">{c.href ? c.action : 'Coming soon'}</span>
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-700 ease-[var(--ease-out-expo)]',
                  c.href ? 'border-line-strong group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink' : 'border-line',
                )}
              >
                <ArrowIcon direction="up-right" />
              </span>
            </span>
          </>
        )
        return (
          <li key={c.key} className="border-b border-line">
            {c.href ? (
              <a
                href={c.href}
                className="group flex items-start gap-4 py-7 transition-[padding] duration-700 ease-[var(--ease-out-expo)] hover:pl-3 md:gap-8"
                data-cursor={c.label}
                {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {inner}
              </a>
            ) : (
              <div className="flex items-start gap-4 py-7 md:gap-8" aria-disabled="true">
                {inner}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

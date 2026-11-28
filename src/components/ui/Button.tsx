import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { Magnetic } from './Magnetic'

type Variant = 'primary' | 'ghost' | 'light' | 'rose'

type Common = {
  children: ReactNode
  variant?: Variant
  icon?: ReactNode
  magnetic?: boolean
  className?: string
  cursor?: string
}

type AsLink = Common & { to: string; href?: never } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>
type AsAnchor = Common & { href: string; to?: never } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>
type AsButton = Common & { to?: never; href?: never } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

export type ButtonProps = AsLink | AsAnchor | AsButton

function Label({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span data-magnetic-inner className="relative inline-flex items-center gap-3">
      <span className="btn-roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
      {icon}
    </span>
  )
}

/** Pill CTA with rolling label, rising fill and optional magnetism. */
export function Button(props: ButtonProps) {
  const { children, variant = 'primary', icon, magnetic = true, className, cursor, ...rest } = props
  const cls = cn('btn', `btn-${variant}`, className)
  let el: ReactNode

  if ('to' in rest && rest.to !== undefined) {
    const { to, ...a } = rest as AsLink
    el = (
      <Link to={to} className={cls} data-cursor={cursor} {...a}>
        <Label icon={icon}>{children}</Label>
      </Link>
    )
  } else if ('href' in rest && rest.href !== undefined) {
    const { href, ...a } = rest as AsAnchor
    const external = /^https?:/.test(href)
    el = (
      <a
        href={href}
        className={cls}
        data-cursor={cursor}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...a}
      >
        <Label icon={icon}>{children}</Label>
      </a>
    )
  } else {
    const b = rest as AsButton
    el = (
      <button type={b.type ?? 'button'} className={cls} data-cursor={cursor} {...b}>
        <Label icon={icon}>{children}</Label>
      </button>
    )
  }

  return magnetic ? <Magnetic>{el}</Magnetic> : el
}

export function ArrowIcon({ className, direction = 'right' }: { className?: string; direction?: 'right' | 'left' | 'up-right' | 'down' | 'up' }) {
  const rotate = { right: 0, left: 180, 'up-right': -45, down: 90, up: -90 }[direction]
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('h-3.5 w-3.5 shrink-0', className)}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M3 12h17m0 0-6.5-6.5M20 12l-6.5 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  )
}

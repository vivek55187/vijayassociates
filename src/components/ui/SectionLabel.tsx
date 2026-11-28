import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** "01 ——— Our Philosophy" — the editorial section marker. */
export function SectionLabel({
  index,
  children,
  className,
  tone = 'theme',
}: {
  index?: string
  children: ReactNode
  className?: string
  tone?: 'theme' | 'light'
}) {
  return (
    <div
      className={cn(
        't-eyebrow flex items-center gap-4',
        tone === 'light' ? 'text-ivory/80' : 'text-accent-strong',
        className,
      )}
      data-reveal="fade"
    >
      {index && <span className="tabular-nums">{index}</span>}
      <span className={cn('h-px w-10', tone === 'light' ? 'bg-ivory/40' : 'bg-accent/50')} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

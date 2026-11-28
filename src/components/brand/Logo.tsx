import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { Monogram } from './Monogram'

/** Header lockup: monogram + tracked wordmark. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Vijay Associates — home"
      className={cn('group inline-flex items-center gap-3.5', className)}
      data-cursor="Home"
    >
      <Monogram
        tone="current"
        aria-hidden="true"
        className="h-8 w-auto text-accent transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 md:h-9"
      />
      <span
        className={cn(
          'flex flex-col leading-none transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]',
          compact && 'pointer-events-none -translate-x-2 opacity-0',
        )}
      >
        <span className="font-serif text-[0.86rem] tracking-[0.22em] whitespace-nowrap uppercase sm:text-[1.02rem] sm:tracking-[0.28em]">Vijay Associates</span>
        <span className="mt-1.5 text-[0.56rem] font-semibold tracking-[0.38em] uppercase opacity-60">Est. 2005</span>
      </span>
    </Link>
  )
}

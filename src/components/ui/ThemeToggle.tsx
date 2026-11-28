import { motion } from 'framer-motion'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/cn'

/**
 * Theme switch — an eclipse glyph that turns over. The switch itself ripples
 * the new theme across the page from the button (View Transitions API).
 */
export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const { theme, toggle } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      data-cursor={next === 'light' ? 'Light' : 'Dark'}
      className={cn('group inline-flex items-center gap-3', className)}
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-current/25 transition-colors duration-500 group-hover:border-current/70">
        <motion.svg
          viewBox="0 0 20 20"
          className="h-4 w-4"
          initial={false}
          animate={{ rotate: theme === 'dark' ? 0 : 180 }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M10 1.75a8.25 8.25 0 0 1 0 16.5Z" fill="currentColor" />
        </motion.svg>
      </span>
      {withLabel && (
        <span className="t-eyebrow">
          {theme === 'dark' ? 'Dark' : 'Light'} <span className="opacity-50">/ {next}</span>
        </span>
      )}
    </button>
  )
}

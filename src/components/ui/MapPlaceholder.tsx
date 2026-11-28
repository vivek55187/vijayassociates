/** Surveyor-style placeholder used until a Google Maps embed is configured. */
export function MapPlaceholder({ label, note }: { label: string; note: string }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden border border-line bg-bg">
      <svg className="absolute inset-0 h-full w-full text-line-strong" aria-hidden="true">
        <defs>
          <pattern id="mp-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mp-grid)" />
        <circle cx="50%" cy="50%" r="120" fill="none" stroke="currentColor" strokeDasharray="2 6" />
        <circle cx="50%" cy="50%" r="220" fill="none" stroke="currentColor" strokeDasharray="2 6" />
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="currentColor" strokeWidth="0.6" />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="currentColor" strokeWidth="0.6" />
      </svg>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="pulse-ring absolute -inset-3 rounded-full bg-accent/40" aria-hidden="true" />
        <span className="relative block h-4 w-4 rounded-full border-2 border-bg bg-accent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 border-t border-line bg-bg/85 p-5 backdrop-blur-sm md:flex-row md:items-center md:justify-between">
        <p className="t-eyebrow text-accent-strong">{label}</p>
        <p className="text-[0.82rem] text-muted">{note}</p>
      </div>
    </div>
  )
}

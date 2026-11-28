import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

const INTRO_KEY = 'va-intro-seen'

function introAlreadySeen() {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}

export type HeaderTone = 'image' | 'plain'

type Ctx = {
  /** The cinematic intro has finished (or was skipped this session). */
  introDone: boolean
  finishIntro: () => void
  /** Whether the intro will play on this page load. */
  introPlays: boolean
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void
  /** Header colouring at the top of the page — ivory over photography, theme colour otherwise. */
  headerTone: HeaderTone
  setHeaderTone: (tone: HeaderTone) => void
}

const AppStateContext = createContext<Ctx | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [introPlays] = useState(() => !introAlreadySeen())
  const [introDone, setIntroDone] = useState(() => !introPlays)
  const [menuOpen, setMenuOpen] = useState(false)
  // Match the landing page's hero before first paint, so the header doesn't fade colour on load.
  const [headerTone, setHeaderTone] = useState<HeaderTone>(() => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/'
    return path === '/' || path === '/gorakhpur' ? 'image' : 'plain'
  })

  const value = useMemo<Ctx>(
    () => ({
      introDone,
      introPlays,
      finishIntro: () => {
        try {
          sessionStorage.setItem(INTRO_KEY, '1')
        } catch {
          /* ignore */
        }
        setIntroDone(true)
      },
      menuOpen,
      setMenuOpen,
      headerTone,
      setHeaderTone,
    }),
    [introDone, introPlays, menuOpen, headerTone],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside <AppStateProvider>')
  return ctx
}

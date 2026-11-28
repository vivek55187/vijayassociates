import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { AnimatePresence } from 'framer-motion'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { SmoothScroll, useSmoothScroll } from '@/providers/SmoothScroll'
import { AppStateProvider, useAppState } from '@/providers/AppState'
import { IntroLoader } from '@/components/loader/IntroLoader'
import { Cursor } from '@/components/cursor/Cursor'
import { Header } from '@/components/layout/Header'
import { MenuOverlay } from '@/components/layout/MenuOverlay'
import { routeInfo } from '@/components/layout/PageShell'
import { StructuredData } from '@/components/layout/StructuredData'
import { Monogram } from '@/components/brand/Monogram'
import { ScrollTrigger } from '@/lib/gsap'
import Home from '@/pages/Home'

// Secondary pages load on demand and are prefetched while the visitor reads.
const pageLoaders = {
  about: () => import('@/pages/About'),
  work: () => import('@/pages/Work'),
  project: () => import('@/pages/Project'),
  contact: () => import('@/pages/Contact'),
  brand: () => import('@/pages/Brand'),
  notFound: () => import('@/pages/NotFound'),
}
const About = lazy(pageLoaders.about)
const Work = lazy(pageLoaders.work)
const Project = lazy(pageLoaders.project)
const Contact = lazy(pageLoaders.contact)
const Brand = lazy(pageLoaders.brand)
const NotFound = lazy(pageLoaders.notFound)

/** Shown only if a page chunk is still downloading — matches the transition curtain. */
function PageFallback() {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-charcoal-2 text-rose" aria-busy="true">
      <Monogram className="h-12 w-auto animate-pulse opacity-80" title="Loading" />
    </div>
  )
}

function usePrefetchPages() {
  const { introDone } = useAppState()
  useEffect(() => {
    if (!introDone) return
    const run = () => Object.values(pageLoaders).forEach((load) => load().catch(() => {}))
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(run)
    else window.setTimeout(run, 1500)
  }, [introDone])
}

function AnimatedRoutes() {
  const location = useLocation()
  const { scrollTo } = useSmoothScroll()
  usePrefetchPages()

  useEffect(() => {
    return () => {
      // runs when the pathname changes — every later page enters with a curtain
      routeInfo.navigations += 1
    }
  }, [location.pathname])

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        scrollTo(0, { immediate: true })
        window.scrollTo(0, 0)
        ScrollTrigger.refresh()
      }}
    >
      <Suspense key={location.pathname} fallback={<PageFallback />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/work" element={<Work />} />
          <Route path="/gorakhpur" element={<Project />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/brand" element={<Brand />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SmoothScroll>
        <AppStateProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <StructuredData />
          <IntroLoader />
          <Header />
          <MenuOverlay />
          <AnimatedRoutes />
          <Cursor />
          <div className="grain" aria-hidden="true" />
        </AppStateProvider>
      </SmoothScroll>
    </ThemeProvider>
  )
}

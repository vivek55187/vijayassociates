import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { monogramGeometry, monogramViewBox, CAP, BASE } from '@/lib/monogram'
import { useAppState } from '@/providers/AppState'
import { useSmoothScroll } from '@/providers/SmoothScroll'

const g = monogramGeometry()
const pad = 26
const viewBox = monogramViewBox(pad, g)
const { box, bar, serifTop, serifFoot } = g
const WORD = 'VIJAY ASSOCIATES'

/**
 * Cinematic intro — plays once per browser session.
 *  1. Charcoal stage; architectural guide lines are drafted.
 *  2. The V is drawn: heavy downstroke, then the hairline upstroke.
 *  3. The A glides in and locks onto the shared hairline.
 *  4. Crossbar, foil glint, wordmark, "Established 2005".
 *  5. A two-layer curtain lifts into the page.
 */
export function IntroLoader() {
  const { introPlays, introDone, finishIntro } = useAppState()
  const { lock } = useSmoothScroll()
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(!introPlays)

  useEffect(() => {
    if (introDone) return
    lock(true)
    return () => lock(false)
  }, [introDone, lock])

  useGSAP(
    () => {
      if (!introPlays) return
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({ paused: true, onComplete: () => setGone(true) })

      if (prefersReducedMotion()) {
        // Reduced motion: a still, composed frame that simply dissolves.
        tl.to(root.current, { autoAlpha: 0, duration: 0.5, delay: 0.9 }).call(finishIntro, [], 0.9)
      } else {
        gsap.set(q('.l-guide'), { scaleX: 0, transformOrigin: '50% 50%' })
        gsap.set(q('.l-clip-heavy'), { attr: { height: 0 } })
        gsap.set(q('.l-clip-hair'), { attr: { y: BASE + 4, height: 0 } })
        gsap.set(q('.l-a'), { x: 52, autoAlpha: 0 })
        gsap.set(q('.l-bar'), { scaleX: 0, transformOrigin: '0% 50%' })
        gsap.set(q('.l-char'), { yPercent: 115 })
        gsap.set(q('.l-est'), { autoAlpha: 0, y: 12 })
        gsap.set(q('.l-meta'), { autoAlpha: 0 })
        gsap.set(q('.l-progress'), { scaleX: 0 })

        tl.to(q('.l-guide'), { scaleX: 1, duration: 1.2, stagger: 0.1, ease: 'va.inOut' })
          .to(q('.l-meta'), { autoAlpha: 1, duration: 0.8 }, 0.2)
          .to(q('.l-progress'), { scaleX: 1, duration: 3.3, ease: 'power1.inOut' }, 0)
          // V — the heavy downstroke…
          .to(q('.l-clip-heavy'), { attr: { height: box.height + 8 }, duration: 0.8, ease: 'power3.inOut' }, 0.35)
          // …then the hairline rises from the vertex to the apex
          .to(q('.l-clip-hair'), { attr: { y: CAP - 4, height: box.height + 8 }, duration: 0.6, ease: 'power3.inOut' }, 0.95)
          // A emerges and aligns with the shared line
          .to(q('.l-a'), { x: 0, autoAlpha: 1, duration: 1.15, ease: 'va.out' }, 1.3)
          .to(q('.l-bar'), { scaleX: 1, duration: 0.7, ease: 'va.inOut' }, 1.75)
          .to(q('.l-guide'), { autoAlpha: 0, duration: 0.8 }, 2.0)
          .fromTo(
            q('.l-shine'),
            { attr: { x: box.minX - 80 } },
            { attr: { x: box.maxX + 40 }, duration: 1.2, ease: 'power2.inOut' },
            1.95,
          )
          .to(q('.l-char'), { yPercent: 0, duration: 1, stagger: 0.028, ease: 'va.out' }, 2.0)
          .to(q('.l-est'), { autoAlpha: 1, y: 0, duration: 0.9 }, 2.45)
          // exit: content rises away, then the curtains lift
          .to(q('.l-stage'), { y: -36, autoAlpha: 0, duration: 0.75, ease: 'va.inOut' }, 3.45)
          .to(q('.l-meta, .l-progress-wrap'), { autoAlpha: 0, duration: 0.4 }, 3.45)
          .to(q('.l-panel-top'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.15, ease: 'va.inOut' }, 3.7)
          .to(q('.l-panel-under'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.15, ease: 'va.inOut' }, 3.86)
          .call(finishIntro, [], 3.95)
      }

      let cancelled = false
      const start = () => {
        if (!cancelled) tl.play()
      }
      // Begin once the display face is ready so letters never swap mid-animation.
      Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start)
      return () => {
        cancelled = true
      }
    },
    { scope: root },
  )

  if (gone) return null

  const guideX1 = box.minX - pad
  const guideX2 = box.maxX + pad

  return (
    <div ref={root} className="fixed inset-0 z-[120]" aria-hidden="true">
      <span className="sr-only">Loading Vijay Associates</span>
      {/* Rose-gold underlayer gives the curtain depth */}
      <div className="l-panel-under absolute inset-0 bg-rose" style={{ clipPath: 'inset(0% 0% 0% 0%)' }} />
      <div
        className="l-panel-top absolute inset-0 flex items-center justify-center bg-charcoal text-ivory"
        style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      >
        <div className="l-stage l-hide flex flex-col items-center">
          <svg viewBox={viewBox} className="h-auto w-[clamp(150px,22vw,250px)] overflow-visible">
            <defs>
              <linearGradient id="l-rg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#E7BDAB" />
                <stop offset="0.5" stopColor="#C98975" />
                <stop offset="1" stopColor="#A8705F" />
              </linearGradient>
              <linearGradient id="l-shine-g" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="l-heavy">
                <rect className="l-clip-heavy" x={box.minX - 4} y={CAP - 4} width={box.width + 8} height={box.height + 8} />
              </clipPath>
              <clipPath id="l-hair">
                <rect className="l-clip-hair" x={box.minX - 4} y={CAP - 4} width={box.width + 8} height={box.height + 8} />
              </clipPath>
              <clipPath id="l-mark">
                <path d={g.body} />
                <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} />
                <rect x={serifTop.x} y={serifTop.y} width={serifTop.w} height={serifTop.h} />
                <rect x={serifFoot.x} y={serifFoot.y} width={serifFoot.w} height={serifFoot.h} />
              </clipPath>
            </defs>

            {/* drafting guides: cap line, crossbar datum, baseline */}
            <g stroke="#C98975" strokeOpacity="0.45" strokeWidth="0.35">
              <line className="l-guide" x1={guideX1} x2={guideX2} y1={CAP} y2={CAP} />
              <line className="l-guide" x1={guideX1} x2={guideX2} y1={bar.y + bar.h / 2} y2={bar.y + bar.h / 2} />
              <line className="l-guide" x1={guideX1} x2={guideX2} y1={BASE} y2={BASE} />
            </g>

            <g fill="url(#l-rg)">
              <g clipPath="url(#l-heavy)">
                <path d={g.vHeavy} />
                <rect x={serifTop.x} y={serifTop.y} width={serifTop.w} height={serifTop.h} />
              </g>
              <g clipPath="url(#l-hair)">
                <path d={g.vHair} />
              </g>
              <g className="l-a">
                <path d={g.aLegs} />
                <rect className="l-bar" x={bar.x} y={bar.y} width={bar.w} height={bar.h} />
                <rect x={serifFoot.x} y={serifFoot.y} width={serifFoot.w} height={serifFoot.h} />
              </g>
            </g>

            <g clipPath="url(#l-mark)" style={{ mixBlendMode: 'soft-light' }}>
              <rect
                className="l-shine"
                x={box.minX - 80}
                y={CAP - 20}
                width="46"
                height={box.height + 40}
                fill="url(#l-shine-g)"
                transform="skewX(-18)"
              />
            </g>
          </svg>

          <div className="mt-10 overflow-hidden">
            <div className="flex font-serif text-[clamp(1.05rem,2.1vw,1.5rem)] tracking-[0.42em] text-ivory">
              {[...WORD].map((ch, i) => (
                <span key={i} className="l-char inline-block">
                  {ch === ' ' ? ' ' : ch}
                </span>
              ))}
            </div>
          </div>
          <div className="l-est mt-5 flex items-center gap-4 text-[0.62rem] font-semibold tracking-[0.5em] text-rose uppercase">
            <span className="h-px w-8 bg-rose/60" />
            Established 2005
            <span className="h-px w-8 bg-rose/60" />
          </div>
        </div>

        <div className="l-meta l-hide container-x absolute inset-x-0 bottom-8 flex items-end justify-between text-[0.62rem] font-semibold tracking-[0.3em] text-ivory/50 uppercase">
          <span>Real Estate Consultancy</span>
          <span className="hidden sm:block">Gorakhpur — India</span>
        </div>
        <div className="l-progress-wrap l-hide absolute inset-x-0 bottom-0 h-px bg-ivory/10">
          <div className="l-progress h-full origin-left bg-rose" />
        </div>
      </div>
    </div>
  )
}

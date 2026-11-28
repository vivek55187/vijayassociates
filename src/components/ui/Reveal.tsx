import { useEffect, useRef, type ElementType, type ReactNode, type RefObject } from 'react'
import { gsap, MQ, SplitText, useGSAP } from '@/lib/gsap'

type SplitType = 'lines' | 'words' | 'chars'

type Props = {
  as?: ElementType
  children: ReactNode
  className?: string
  type?: SplitType
  delay?: number
  stagger?: number
  duration?: number
  start?: string
  /** Controlled mode: the reveal waits until `play` becomes true. */
  play?: boolean
  id?: string
}

/**
 * Masked text reveal (GSAP SplitText). Lines, words or characters rise from
 * behind an invisible mask. Re-splits responsively; static for reduced motion.
 */
export function Reveal({
  as: Tag = 'div',
  children,
  className,
  type = 'lines',
  delay = 0,
  stagger,
  duration = 1.25,
  start = 'top 88%',
  play,
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  const anim = useRef<gsap.core.Tween | null>(null)
  const controlled = play !== undefined
  const playRef = useRef(play)
  playRef.current = play

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const split = SplitText.create(el, {
          type: type === 'lines' ? 'lines' : `lines,${type}`,
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit(self) {
            const targets = type === 'lines' ? self.lines : type === 'words' ? self.words : self.chars
            const tween = gsap.from(targets, {
              yPercent: 115,
              rotate: type === 'chars' ? 0 : 1.5,
              transformOrigin: '0% 0%',
              duration,
              delay,
              stagger: stagger ?? (type === 'chars' ? 0.025 : type === 'words' ? 0.04 : 0.1),
              ease: 'va.out',
              paused: controlled && !playRef.current,
              scrollTrigger: controlled ? undefined : { trigger: el, start, once: true },
            })
            anim.current = tween
            return tween
          },
        })
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  useEffect(() => {
    if (controlled && play) anim.current?.play()
  }, [controlled, play])

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}

/**
 * Scroll reveals for simple elements inside a scope:
 *  data-reveal="fade"  — rise and fade
 *  data-reveal="mask"  — image wipes open from below, inner image settles
 *  data-reveal="line"  — hairline draws from the left
 *  data-reveal="stagger" — direct children fade up in sequence
 *  data-delay="0.2"    — optional delay
 */
export function useScrollReveals(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]', root).forEach((el) => {
          const kind = el.dataset.reveal
          const delay = Number(el.dataset.delay ?? 0)
          const st = { trigger: el, start: 'top 90%', once: true }
          if (kind === 'fade') {
            gsap.from(el, { y: 48, autoAlpha: 0, duration: 1.3, delay, scrollTrigger: st })
          } else if (kind === 'stagger') {
            gsap.from(el.children, { y: 40, autoAlpha: 0, duration: 1.2, delay, stagger: 0.09, scrollTrigger: st })
          } else if (kind === 'line') {
            gsap.from(el, { scaleX: 0, transformOrigin: '0% 50%', duration: 1.6, delay, ease: 'va.inOut', scrollTrigger: st })
          } else if (kind === 'mask') {
            const img = el.querySelector('img')
            gsap.fromTo(
              el,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, delay, ease: 'va.inOut', scrollTrigger: st },
            )
            if (img) gsap.from(img, { scale: 1.35, duration: 2.2, delay, ease: 'va.out', scrollTrigger: st })
          }
        })
        // Parallax: data-speed="-0.15" (fraction of element height)
        gsap.utils.toArray<HTMLElement>('[data-speed]', root).forEach((el) => {
          const speed = Number(el.dataset.speed)
          gsap.fromTo(
            el,
            { yPercent: -speed * 50 },
            {
              yPercent: speed * 50,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      })
      return () => mm.revert()
    },
    { scope, dependencies: deps },
  )
}

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, useGSAP)

/** Signature easing: a long, confident deceleration. */
CustomEase.create('va.out', '0.16, 1, 0.3, 1')
/** For curtains and masks: weighted, theatrical in-out. */
CustomEase.create('va.inOut', '0.76, 0, 0.24, 1')

gsap.defaults({ ease: 'va.out', duration: 1.1 })
ScrollTrigger.config({ ignoreMobileResize: true })

/** Shared media query conditions for gsap.matchMedia(). */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
} as const

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches

export { gsap, ScrollTrigger, SplitText, useGSAP }

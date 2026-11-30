import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { prefersReducedMotion } from './quality'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Smooth, inertial scrolling that stays in lock-step with ScrollTrigger. */
export function initSmoothScroll(): () => void {
  ScrollTrigger.config({ ignoreMobileResize: true })

  if (prefersReducedMotion()) {
    return () => {}
  }

  lenis = new Lenis({
    duration: 1.15,
    wheelMultiplier: 0.9,
    smoothWheel: true,
    // touch keeps native momentum scrolling, which feels right on phones
  })
  lenis.on('scroll', ScrollTrigger.update)

  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  if (import.meta.env.DEV) (window as unknown as { __lenis?: Lenis }).__lenis = lenis

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked)
  if (locked) lenis?.stop()
  else lenis?.start()
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 2.4, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 2.4 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

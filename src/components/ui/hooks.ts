import { createContext, useContext, useEffect, useState, type RefObject } from 'react'
import { useMotionValueEvent, useScroll, type MotionValue } from 'framer-motion'
import gsap from 'gsap'
import { currentT } from '../../lib/scrollStore'
import { SECTION_IDS, type SectionId } from '../../lib/timeline'

/** true once the loading screen has gone — used to start entrance animations at the right moment */
export const ReadyContext = createContext(false)
export const useReady = () => useContext(ReadyContext)

/** 0..1 progress through a section's pinned span (same range ScrollTrigger uses for the 3D). */
export function useSectionProgress(ref: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return scrollYProgress
}

/** Which of `n` equal-or-custom steps is active for a progress value. */
export function useStep(progress: MotionValue<number>, thresholds: number[]): number {
  const compute = (p: number) => {
    let idx = 0
    thresholds.forEach((t, i) => {
      if (p >= t) idx = i
    })
    return idx
  }
  const [step, setStep] = useState(() => compute(progress.get()))
  useMotionValueEvent(progress, 'change', (p) => {
    const s = compute(p)
    setStep((prev) => (prev === s ? prev : s))
  })
  return step
}

/** The section currently under the viewport, for navigation highlighting. */
export function useActiveSection(): SectionId | 'contact' {
  const [active, setActive] = useState<SectionId | 'contact'>('hero')
  useEffect(() => {
    const tick = () => {
      const i = Math.min(SECTION_IDS.length - 1, Math.max(0, Math.floor(currentT() + 0.02)))
      // contact is plain flow after the pinned stages, so it is detected by position instead
      const contact = document.getElementById('contact')
      const id = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.5 ? 'contact' : SECTION_IDS[i]
      setActive((prev) => (prev === id ? prev : id))
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])
  return active
}

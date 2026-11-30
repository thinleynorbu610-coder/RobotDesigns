/**
 * Bridges GSAP ScrollTrigger → the 3D scene.
 *
 * Each <section id="…"> is tall and contains a `position: sticky` stage. A ScrollTrigger
 * with start "top top" / end "bottom bottom" reports 0..1 for exactly the span during
 * which that stage is pinned. We write those numbers into a plain mutable object (no React
 * state), so the render loop can read them every frame with zero re-renders.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SECTION_IDS, type SectionId } from './timeline'

gsap.registerPlugin(ScrollTrigger)

export const scrollStore = {
  sections: Object.fromEntries(SECTION_IDS.map((id) => [id, 0])) as Record<SectionId, number>,
  /** page progress 0..1 (for the progress indicator) */
  page: 0,
}

/** Global timeline position: whole sections already passed + progress through the current one. */
export function currentT(): number {
  let T = 0
  for (const id of SECTION_IDS) T += scrollStore.sections[id]
  return T
}

export function initSectionTriggers(): () => void {
  const triggers: ScrollTrigger[] = []

  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (!el) continue
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollStore.sections[id] = self.progress
      },
      onRefresh: (self) => {
        scrollStore.sections[id] = self.progress
      },
    })
    scrollStore.sections[id] = st.progress
    triggers.push(st)
  }

  const pageTrigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      scrollStore.page = self.progress
    },
  })
  triggers.push(pageTrigger)

  ScrollTrigger.refresh()

  return () => {
    triggers.forEach((t) => t.kill())
  }
}

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { scrollStore } from '../lib/scrollStore'
import { SECTION_IDS } from '../lib/timeline'
import { scrollToSection } from '../lib/smoothScroll'
import { useActiveSection } from './ui/hooks'

const LABELS = ['Intro', 'Anatomy', 'Assembly', 'Intelligence', 'Engineering', 'Future']

/** Hairline progress bar across the top + a section rail on wide screens. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  const active = useActiveSection()

  useEffect(() => {
    const tick = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${scrollStore.page.toFixed(4)})`
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]" aria-hidden>
        <div ref={bar} className="h-full origin-left scale-x-0 bg-accent/80" />
      </div>
      {/* the rail maps the 3D story only, so it steps aside on the contact page and footer */}
      <ol
        className={`fixed right-[clamp(1rem,2.2vw,2.2rem)] top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 transition-opacity duration-500 lg:flex ${
          active === 'contact' ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        aria-label="Sections"
      >
        {SECTION_IDS.map((id, i) => (
          <li key={id}>
            <button
              onClick={() => scrollToSection(id)}
              aria-label={LABELS[i]}
              aria-current={active === id ? 'true' : undefined}
              className="group relative flex h-5 w-5 cursor-pointer items-center justify-center"
            >
              <span
                className={`block rounded-full transition-all duration-500 ${
                  active === id ? 'h-2 w-2 bg-accent' : 'h-1 w-1 bg-faint group-hover:bg-fg'
                }`}
              />
              <span className="eyebrow pointer-events-none absolute right-7 whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {LABELS[i]}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

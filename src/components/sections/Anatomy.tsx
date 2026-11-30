import { useEffect, useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { SITE } from '../../content/site'
import { CALLOUTS } from '../../content/callouts'
import { calloutEls, type CalloutNodes } from '../../lib/calloutRegistry'
import { Reveal, Words } from '../ui/Reveal'
import { useSectionProgress } from '../ui/hooks'

export function Anatomy() {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  // copy is only needed while the parts come apart; it steps aside for the callouts
  const copyOpacity = useTransform(p, [0.04, 0.2, 0.5, 0.62], [0, 1, 1, 0])

  return (
    <section ref={ref} id="anatomy" className="relative h-[260svh]" aria-label="The anatomy">
      <div className="stage">
        <motion.div
          style={{ opacity: copyOpacity }}
          className="absolute inset-x-0 top-0 mx-auto flex h-full max-w-[1800px] flex-col justify-end px-[clamp(1.25rem,4vw,4rem)] pb-[clamp(3rem,9vh,6rem)] pt-28 md:wide:justify-center md:wide:pb-0"
        >
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="text-accent">02</span>
              <span className="h-px w-8 bg-line-strong" />
              {SITE.anatomy.eyebrow}
            </p>
          </Reveal>
          <h2 className="mt-5 max-w-[34rem] text-[clamp(2rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.03em]">
            <Words text={SITE.anatomy.title} />
          </h2>
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-[25rem] text-[clamp(0.92rem,1vw,1rem)] leading-relaxed text-muted">{SITE.anatomy.sub}</p>
          </Reveal>
        </motion.div>
      </div>
    </section>
  )
}

/**
 * Leader-line labels pinned to parts of the exploded robot. Their screen positions and opacity are
 * written straight into the DOM every frame by the 3D scene (see Robot.tsx → updateCallouts).
 */
export function CalloutLayer() {
  useEffect(() => () => calloutEls.clear(), [])

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-label="Component labels">
      {CALLOUTS.map((c) => {
        const right = c.side === 'right'
        const refs: Partial<CalloutNodes> = {}
        const commit = () => {
          if (refs.root && refs.line && refs.label) calloutEls.set(c.id, refs as CalloutNodes)
        }
        return (
          <div
            key={c.id}
            ref={(el) => {
              if (el) {
                refs.root = el
                commit()
              }
            }}
            className="invisible absolute left-0 top-0 h-0 w-0 opacity-0 will-change-transform"
          >
            <span className="callout-dot absolute left-0 top-0 block h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/90" />
            <span
              ref={(el) => {
                if (el) {
                  refs.line = el
                  commit()
                }
              }}
              className="absolute left-0 top-0 block h-px w-0 origin-left bg-accent/45 transition-colors duration-300 peer-hover:bg-accent peer-focus-visible:bg-accent"
              style={{ order: 2 }}
            />
            <div
              ref={(el) => {
                if (el) {
                  refs.label = el
                  commit()
                }
              }}
              tabIndex={0}
              className="peer group pointer-events-auto absolute left-0 top-0 w-[8.2rem] outline-none md:wide:w-[15rem]"
              style={{ order: 1 }}
            >
              <div className={`${right ? 'border-l pl-3 text-left' : 'border-r pr-3 text-right'} border-accent/40 transition-colors duration-300 group-hover:border-accent group-focus-visible:border-accent`}>
                <p className="font-mono text-[0.62rem] uppercase leading-tight tracking-[0.14em] text-fg transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent md:wide:text-[0.68rem]">
                  {c.title}
                </p>
                <p className="mt-1 hidden text-[0.78rem] leading-snug text-muted transition-colors duration-300 group-hover:text-fg/90 md:wide:block">
                  {c.text}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

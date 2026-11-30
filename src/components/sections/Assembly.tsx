import { useRef } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { useState } from 'react'
import { SITE } from '../../content/site'
import { ASSEMBLY_STAGES, sampleBuild, stageForBuild } from '../../lib/timeline'
import { useSectionProgress } from '../ui/hooks'

const EASE = [0.16, 1, 0.3, 1] as const

export function Assembly() {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  const build = useTransform(p, (v) => sampleBuild(2 + v))
  const [stage, setStage] = useState(0)
  const [pct, setPct] = useState(0)

  useMotionValueEvent(build, 'change', (b) => {
    const s = stageForBuild(b)
    setStage((prev) => (prev === s ? prev : s))
    setPct(Math.round(b * 100))
  })

  const current = ASSEMBLY_STAGES[stage]
  const complete = stage === ASSEMBLY_STAGES.length - 1
  const headOpacity = useTransform(p, [0, 0.04, 0.96, 1], [0, 1, 1, 1])

  return (
    <section ref={ref} id="assembly" className="relative h-[520svh]" aria-label="The assembly">
      <div className="stage">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent wide:bg-gradient-to-r wide:from-ink/60 wide:via-ink/10" />

        <motion.div style={{ opacity: headOpacity }} className="absolute inset-0 mx-auto max-w-[1800px] px-[clamp(1.25rem,4vw,4rem)]">
          {/* top-left eyebrow */}
          <p className="eyebrow absolute left-[clamp(1.25rem,4vw,4rem)] top-24 flex items-center gap-3 md:top-32">
            <span className="text-accent">03</span>
            <span className="h-px w-8 bg-line-strong" />
            {SITE.assembly.eyebrow}
          </p>

          {/* stage copy, bottom-left */}
          <div className="absolute bottom-[clamp(3rem,9vh,6rem)] left-[clamp(1.25rem,4vw,4rem)] right-[clamp(1.25rem,4vw,4rem)] md:right-auto md:w-[28rem]">
            <div className="flex items-baseline gap-3 font-mono text-[0.72rem] tracking-[0.18em] text-muted">
              <span className="text-[clamp(2.6rem,5vw,4.4rem)] font-light leading-none tracking-[-0.04em] text-fg tabular-nums">
                0{current.id}
              </span>
              <span>/ 05</span>
            </div>

            <div className="relative mt-5 h-[8.2rem] md:h-[9.4rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.key}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.65, ease: EASE }}
                  className="absolute inset-0"
                >
                  <h2 className="text-[clamp(1.7rem,3.4vw,3rem)] font-medium leading-[1.03] tracking-[-0.03em]">
                    {complete ? SITE.assembly.finalTitle : current.title}
                  </h2>
                  <p className="mt-3 text-[clamp(0.92rem,1vw,1rem)] leading-relaxed text-muted">
                    {complete ? `${SITE.assembly.finalLine} Eyes lit, core live, standing on its own.` : current.line}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* build rail */}
          <div className="absolute bottom-[clamp(3rem,9vh,6rem)] right-[clamp(1.25rem,4vw,4rem)] hidden w-[13.5rem] [text-shadow:0_0_14px_rgb(6_7_10/0.95)] md:block lg:right-[clamp(3.5rem,7vw,8rem)]">
            <div className="mb-5 flex items-baseline justify-between font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">
              <span>Build</span>
              <span className="tabular-nums text-fg">{String(pct).padStart(3, '0')}%</span>
            </div>
            <ol className="relative space-y-3.5 border-l border-line pl-5">
              <motion.span
                className="absolute -left-px top-0 w-px origin-top bg-accent"
                style={{ scaleY: build, height: '100%' }}
                aria-hidden
              />
              {ASSEMBLY_STAGES.map((s, i) => (
                <li
                  key={s.key}
                  aria-current={i === stage ? 'step' : undefined}
                  className={`flex items-baseline gap-3 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition-colors duration-500 ${
                    i === stage ? 'text-fg' : i < stage ? 'text-muted' : 'text-faint'
                  }`}
                >
                  <span className="tabular-nums">0{s.id}</span>
                  {s.title}
                </li>
              ))}
            </ol>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

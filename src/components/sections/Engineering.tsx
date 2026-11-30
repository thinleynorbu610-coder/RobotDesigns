import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { SITE } from '../../content/site'
import { Reveal, Words } from '../ui/Reveal'
import { useSectionProgress, useStep } from '../ui/hooks'

export function Engineering() {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  // matches the camera: back/structure → knee/actuation → foot/sensing
  const step = useStep(p, [0, 0.36, 0.7])
  const d = SITE.engineering
  const opacity = useTransform(p, [0, 0.08, 0.18], [0, 0, 1])
  const y = useTransform(p, [0.08, 0.2], [28, 0])

  return (
    <section ref={ref} id="engineering" className="relative h-[340svh]" aria-label="Engineering details">
      <div className="stage">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent wide:bg-gradient-to-r wide:from-ink/75 wide:via-transparent" />

        <motion.div style={{ opacity, y }} className="absolute inset-0 mx-auto flex max-w-[1800px] flex-col justify-end px-[clamp(1.25rem,4vw,4rem)] pb-[clamp(2rem,5vh,3.5rem)] pt-24 md:wide:justify-center md:wide:pb-0 short:pb-4 short:pt-16">
          <div className="md:max-w-[34rem] short:max-w-[24rem]">
            <Reveal>
              <p className="eyebrow flex items-center gap-3">
                <span className="text-accent">05</span>
                <span className="h-px w-8 bg-line-strong" />
                {d.eyebrow}
              </p>
            </Reveal>
            <h2 className="mt-5 text-[clamp(2rem,4.2vw,3.8rem)] short:mt-3 short:text-[1.75rem] font-medium leading-[1.02] tracking-[-0.03em]">
              <Words text={d.title} />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-5 hidden max-w-[28rem] text-[clamp(0.92rem,1vw,1rem)] leading-relaxed text-muted md:block short:hidden">{d.sub}</p>
            </Reveal>

            <div className="mt-6 md:mt-10 short:mt-4">
              {/* group tabs */}
              <div role="tablist" aria-label="Engineering systems" className="flex gap-6 border-b border-line">
                {d.groups.map((g, i) => (
                  <span
                    key={g.k}
                    role="tab"
                    aria-selected={i === step}
                    className={`relative pb-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] transition-colors duration-500 ${
                      i === step ? 'text-fg' : 'text-faint'
                    }`}
                  >
                    {g.k}
                    <span
                      className={`absolute inset-x-0 -bottom-px h-px origin-left bg-accent transition-transform duration-700 ease-out-expo ${
                        i === step ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </span>
                ))}
              </div>

              {/* active group's spec rows */}
              <div className="relative min-h-[10.75rem] md:min-h-[13.25rem] short:min-h-[8.75rem]">
                {d.groups.map((g, gi) => (
                  <dl
                    key={g.k}
                    role="tabpanel"
                    aria-hidden={gi !== step}
                    className={`absolute inset-x-0 top-0 transition-all duration-700 ease-out-expo ${
                      gi === step ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                    }`}
                  >
                    {g.rows.map(([k, v]) => (
                      <div key={k} className="flex items-baseline justify-between gap-6 border-b border-line py-2.5 md:py-3.5 short:py-1.5">
                        <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">{k}</dt>
                        <dd className="text-right text-[0.86rem] text-fg md:text-[0.92rem]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                ))}
              </div>
            </div>

            <p className="mt-6 short:mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-faint">{d.note}</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

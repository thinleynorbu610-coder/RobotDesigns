import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { SITE } from '../../content/site'
import { Reveal, Words } from '../ui/Reveal'
import { useSectionProgress, useStep } from '../ui/hooks'

export function Intelligence() {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  // matches the camera: head (perceive) → core (reason) → hand (act)
  const step = useStep(p, [0, 0.4, 0.72])
  const d = SITE.intelligence
  // copy arrives once the camera has settled on the head, so it never fights the robot
  const opacity = useTransform(p, [0, 0.1, 0.2], [0, 0, 1])
  const y = useTransform(p, [0.1, 0.22], [28, 0])

  return (
    <section ref={ref} id="intelligence" className="relative h-[320svh]" aria-label="Intelligence">
      <div className="stage">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent wide:bg-gradient-to-r wide:from-ink/70 wide:via-transparent" />

        <motion.div style={{ opacity, y }} className="absolute inset-0 mx-auto flex max-w-[1800px] flex-col justify-end gap-8 px-[clamp(1.25rem,4vw,4rem)] pb-[clamp(2.2rem,6vh,4rem)] pt-24 md:wide:justify-center md:wide:pb-0 short:pb-4 short:pt-16">
          <div className="md:max-w-[36rem] lg:max-w-[40rem] short:max-w-[26rem]">
            <Reveal>
              <p className="eyebrow flex items-center gap-3">
                <span className="text-accent">04</span>
                <span className="h-px w-8 bg-line-strong" />
                {d.eyebrow}
              </p>
            </Reveal>

            <h2 className="mt-5 text-[clamp(2rem,4.6vw,4.2rem)] short:mt-3 short:text-[1.75rem] font-medium leading-[1.02] tracking-[-0.03em]">
              {d.title.map((line, i) => (
                <span key={line} className="block">
                  <Words text={line} delay={i * 0.18} />
                </span>
              ))}
            </h2>

            <Reveal delay={0.2}>
              <p className="mt-5 hidden max-w-[30rem] text-[clamp(0.92rem,1vw,1rem)] leading-relaxed text-muted md:wide:block short:hidden">{d.sub}</p>
            </Reveal>

            <ul className="mt-6 md:mt-[clamp(1.5rem,4vh,2.5rem)] short:mt-4">
              {d.items.map((it, i) => {
                const on = i === step
                return (
                  <li
                    key={it.k}
                    className={`group relative border-t border-line py-4 transition-opacity duration-700 md:py-[clamp(0.75rem,2vh,1.25rem)] short:py-2 ${on ? 'opacity-100' : 'opacity-40'}`}
                  >
                    <span
                      className={`absolute left-0 top-[-1px] h-px bg-accent transition-all duration-1000 ease-out-expo ${on ? 'w-full' : 'w-0'}`}
                      aria-hidden
                    />
                    <div className="flex gap-4 md:gap-8">
                      <span className="w-7 pt-1 font-mono text-[0.7rem] tracking-[0.14em] text-muted tabular-nums">0{i + 1}</span>
                      <div>
                        <h3 className="text-[clamp(1.1rem,1.7vw,1.5rem)] font-medium tracking-tight">{it.k}</h3>
                        <p
                          className={`overflow-hidden text-[0.9rem] leading-relaxed text-muted transition-all duration-700 ease-out-expo ${
                            on ? 'mt-2 max-h-24 opacity-100' : 'max-h-0 opacity-0 md:max-h-24 md:opacity-100 md:mt-2 short:mt-0 short:max-h-0 short:opacity-0'
                          }`}
                        >
                          {it.t}
                        </p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <dl className="mt-[clamp(1.25rem,3.5vh,2rem)] hidden gap-10 md:wide:flex short:hidden">
              {d.stats.map((s) => (
                <div key={s.l} className="flex flex-col-reverse gap-1.5">
                  <dt className="eyebrow">{s.l}</dt>
                  <dd className="text-[clamp(1.3rem,2vw,1.9rem)] font-light tracking-[-0.03em] text-fg tabular-nums">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>

        </motion.div>
      </div>
    </section>
  )
}

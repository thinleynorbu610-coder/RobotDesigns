import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { SITE } from '../../content/site'
import { Words } from '../ui/Reveal'
import { useReady, useSectionProgress } from '../ui/hooks'
import { scrollToSection } from '../../lib/smoothScroll'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const ready = useReady()
  const p = useSectionProgress(ref)
  // the copy gets out of the robot's way as the camera starts to move
  const opacity = useTransform(p, [0, 0.38], [1, 0])
  const y = useTransform(p, [0, 0.38], [0, -40])
  const hint = useTransform(p, [0, 0.12], [1, 0])

  return (
    <section ref={ref} id="hero" className="relative h-[200svh]" aria-label="Introduction">
      <div className="stage">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />

        <motion.div
          style={{ opacity, y }}
          className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1800px] flex-col justify-end px-[clamp(1.25rem,4vw,4rem)] pr-[calc(clamp(1.25rem,4vw,4rem)+2.5rem)] pb-[clamp(5.5rem,11vh,8rem)] md:pb-[clamp(3.5rem,8vh,6rem)]"
        >
          <motion.p
            className="eyebrow mb-5 flex items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 1.2, delay: 0.2 }}
          >
            <span className="h-px w-8 bg-accent" />
            {SITE.hero.eyebrow}
          </motion.p>

          <h1 className="text-[clamp(2.5rem,5vw,4.9rem)] font-medium uppercase leading-[0.94] tracking-[-0.035em] text-fg">
            {SITE.hero.headline.map((line, i) => (
              <span key={line} className="block">
                <Words text={line} animate={ready} delay={0.25 + i * 0.2} />
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-6 max-w-[27rem] text-[clamp(0.95rem,1.05vw,1.05rem)] leading-relaxed text-muted"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 14 }}
            transition={{ duration: 1.1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            {SITE.hero.sub}
          </motion.p>
        </motion.div>

        <motion.button
          style={{ opacity: hint }}
          onClick={() => scrollToSection('anatomy')}
          className="absolute bottom-[clamp(1.2rem,3vh,2.2rem)] right-[clamp(1.25rem,4vw,4rem)] flex cursor-pointer flex-col items-center gap-3 md:bottom-[clamp(3.5rem,8vh,6rem)]"
          aria-label="Scroll to explore"
          initial={{ opacity: 0 }}
        >
          <span className="eyebrow [writing-mode:vertical-rl]">Scroll</span>
          <span className="relative h-14 w-px overflow-hidden bg-line-strong">
            <motion.span
              className="absolute inset-x-0 top-0 h-5 bg-accent"
              animate={{ y: ['-100%', '280%'] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }}
            />
          </span>
        </motion.button>
      </div>
    </section>
  )
}

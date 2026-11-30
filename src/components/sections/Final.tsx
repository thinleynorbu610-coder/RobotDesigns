import { SITE } from '../../content/site'
import { Reveal, Words } from '../ui/Reveal'
import { scrollToSection } from '../../lib/smoothScroll'

export function Final() {
  const d = SITE.final
  return (
    <section id="final" className="relative h-[220svh]" aria-label="Get early access">
      <div className="stage">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1800px] flex-col items-center px-[clamp(1.25rem,4vw,4rem)] pb-[clamp(5.5rem,13vh,9rem)] text-center short:pb-14">
          <Reveal>
            <p className="eyebrow">{d.eyebrow}</p>
          </Reveal>
          <h2 className="mt-5 text-[clamp(2.3rem,5.8vw,5.4rem)] short:mt-3 short:text-[2rem] font-medium uppercase leading-[0.96] tracking-[-0.035em]">
            {d.headline.map((line, i) => (
              <span key={line} className="block">
                <Words text={line} delay={i * 0.2} />
              </span>
            ))}
          </h2>
          <Reveal delay={0.35}>
            <p className="mx-auto mt-6 max-w-[26rem] short:mt-3 text-[clamp(0.92rem,1vw,1rem)] leading-relaxed text-muted">{d.sub}</p>
          </Reveal>
          <Reveal delay={0.5} className="mt-9 flex flex-col items-center gap-5 sm:flex-row sm:gap-8 short:mt-5">
            <button
              onClick={() => scrollToSection('contact')}
              className="group cursor-pointer inline-flex items-center gap-3 rounded-full bg-fg px-7 py-3.5 text-[0.9rem] font-medium text-ink transition-all duration-500 hover:bg-white hover:shadow-[0_0_0_6px_rgb(255_255_255/0.08)]"
            >
              {d.cta}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-500 group-hover:translate-x-1" aria-hidden>
                <path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => scrollToSection('assembly')}
              className="cursor-pointer text-[0.86rem] text-muted underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors duration-300 hover:text-fg hover:decoration-fg"
            >
              {d.replay}
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

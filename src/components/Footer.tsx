import { useRef } from 'react'
import { useScroll } from 'framer-motion'
import { SITE } from '../content/site'
import { scrollToSection, scrollToTop } from '../lib/smoothScroll'
import { ScrubLine } from './ui/Reveal'

const link =
  'cursor-pointer text-left text-[0.92rem] text-muted transition-colors duration-300 hover:text-fg focus-visible:text-fg'

export function Footer() {
  const c = SITE.credit
  const ref = useRef<HTMLElement>(null)
  // the bottom bar sits at the very end of the page and never scrolls high, so it follows the
  // footer's overall progress (which always reaches 1 at the bottom) instead of its own position
  const { scrollYProgress: end } = useScroll({ target: ref, offset: ['start end', 'end end'] })

  return (
    <footer ref={ref} className="relative z-10 border-t border-line bg-ink">
      {/* a faint accent hairline along the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" aria-hidden />

      <div className="mx-auto max-w-[1800px] px-[clamp(1.25rem,4vw,4rem)] pb-8 pt-[clamp(3.5rem,8vw,6rem)]">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1.2fr] md:gap-[clamp(2rem,5vw,6rem)]">
          {/* brand */}
          <div>
            <ScrubLine>
              <button onClick={scrollToTop} className="flex cursor-pointer items-center" aria-label="Back to top">
                <span className="flex items-end gap-3">
                  <img src="/logo-nd.png" alt="" aria-hidden width={1511} height={768} className="h-8 w-auto drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" />
                  <span className="text-[0.95rem] font-medium tracking-[0.06em] text-fg">
                    {SITE.brand}
                  </span>
                </span>
              </button>
            </ScrubLine>
            <ScrubLine as="p" className="mt-6 max-w-[22rem] text-[0.95rem] leading-relaxed text-muted">
              {SITE.footer.tagline}
            </ScrubLine>
            <ScrubLine>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-6 inline-block text-[0.95rem] text-fg underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors duration-300 hover:text-accent hover:decoration-accent"
              >
                {SITE.email}
              </a>
            </ScrubLine>
          </div>

          {/* explore */}
          <nav aria-label="Footer">
            <ScrubLine as="p" className="eyebrow" lag={0.04}>Explore</ScrubLine>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1">
              {SITE.nav.map((n, i) => (
                <ScrubLine key={n.id} as="li" y={18} lag={0.04 + (i % 2) * 0.03}>
                  <button onClick={() => scrollToSection(n.id)} className={link}>
                    {n.label}
                  </button>
                </ScrubLine>
              ))}
            </ul>
          </nav>

          {/* developer */}
          <div>
            <ScrubLine as="p" className="eyebrow" lag={0.08}>Developer</ScrubLine>
            <ScrubLine as="p" className="mt-5 text-[clamp(1.3rem,1.9vw,1.7rem)] font-medium tracking-tight text-fg" lag={0.08}>
              {c.name}
            </ScrubLine>
            <ScrubLine as="p" className="mt-2 max-w-[20rem] text-[0.92rem] leading-relaxed text-muted" lag={0.08}>
              {c.role}
            </ScrubLine>
          </div>
        </div>

        {/* teams & projects */}
        <div className="mt-[clamp(3rem,7vw,5rem)]">
          <ScrubLine as="p" className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" />
            Also building with
          </ScrubLine>
          <ul className="mt-8 flex flex-col gap-10 sm:flex-row sm:items-end sm:gap-0">
            {c.work.map((w, i) => (
              <ScrubLine
                key={w.name}
                as="li"
                y={40}
                lag={i * 0.06}
                className="group sm:px-[clamp(2rem,4vw,3.5rem)] sm:first:pl-0 sm:[&+li]:border-l sm:[&+li]:border-line"
              >
                <img
                  src={w.logo}
                  alt={`${w.name} logo`}
                  width={w.w}
                  height={w.h}
                  loading="lazy"
                  className="h-14 w-auto opacity-90 transition-[opacity,transform] duration-700 ease-out-expo group-hover:-translate-y-0.5 group-hover:opacity-100"
                />
                <p className="mt-5 text-[1.05rem] font-medium tracking-tight text-fg">{w.name}</p>
                <p className="mt-1 text-[0.9rem] text-muted">
                  {c.name} · <span className="text-accent">{w.role}</span>
                </p>
              </ScrubLine>
            ))}
          </ul>
        </div>

        {/* bottom bar */}
        <div className="mt-[clamp(3rem,7vw,5rem)] flex flex-col gap-4 border-t border-line pt-6 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-faint md:flex-row md:items-center md:justify-between">
          <ScrubLine as="span" progress={end} at={0.84} span={0.1} y={14}>
            © {new Date().getFullYear()} — concept
          </ScrubLine>
          <ScrubLine as="span" progress={end} at={0.87} span={0.1} y={14}>
            Designed &amp; developed by <span className="text-muted">{c.name}</span> · {c.short}
          </ScrubLine>
          <ScrubLine progress={end} at={0.9} span={0.1} y={14}>
            <button
              onClick={scrollToTop}
              className="group flex w-fit cursor-pointer items-center gap-2 uppercase tracking-[0.14em] text-muted transition-colors duration-300 hover:text-fg"
            >
              Back to top
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="transition-transform duration-500 group-hover:-translate-y-0.5" aria-hidden>
                <path d="M8 13V3m0 0L4 7m4-4 4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </ScrubLine>
        </div>
      </div>
    </footer>
  )
}

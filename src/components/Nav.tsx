import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SITE } from '../content/site'
import { scrollToSection, scrollToTop } from '../lib/smoothScroll'
import { useActiveSection } from './ui/hooks'

function Mark() {
  return (
    <span className="flex items-end gap-3">
      <img
        src="/logo-nd.png"
        alt=""
        aria-hidden
        width={1511}
        height={768}
        className="h-10 w-auto drop-shadow-[0_0_6px_rgba(255,255,255,0.35)] md:h-12"
      />
      <span className="text-[clamp(0.9rem,1.2vw,1.15rem)] font-medium tracking-[0.06em] text-fg">
        {SITE.brand}
      </span>
    </span>
  )
}

export function Nav() {
  const active = useActiveSection()
  const [open, setOpen] = useState(false)
  // once the last stage unpins, page content scrolls under the nav, so it needs a real backdrop
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const final = document.getElementById('final')
    if (!final) return
    const onScroll = () => setSolid(final.getBoundingClientRect().bottom < window.innerHeight + 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('is-locked')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('is-locked')
    }
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    // wait a beat so the unlocked page can actually scroll
    window.setTimeout(() => scrollToSection(id), 60)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/80 to-transparent" />
      <div
        className={`pointer-events-none absolute inset-0 border-b border-line bg-ink/80 backdrop-blur-md transition-opacity duration-500 ${
          solid && !open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <nav
        aria-label="Primary"
        className="relative mx-auto flex h-16 max-w-[1800px] items-center justify-between px-[clamp(1.25rem,4vw,4rem)] md:h-20 short:h-14"
      >
        <button onClick={scrollToTop} className="flex cursor-pointer items-center" aria-label="Back to top">
          <Mark />
        </button>

        <ul className="hidden items-center gap-9 md:flex">
          {SITE.nav.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => scrollToSection(n.id)}
                aria-current={active === n.id ? 'true' : undefined}
                className={`group relative cursor-pointer py-2 text-[0.8rem] tracking-wide transition-colors duration-500 ${
                  active === n.id ? 'text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                {n.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-700 ease-out-expo ${
                    active === n.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <button
            onClick={() => scrollToSection('contact')}
            className="hidden cursor-pointer rounded-full border border-line-strong px-4 py-2 text-[0.78rem] text-fg transition-colors duration-500 hover:border-fg/60 hover:bg-white/5 md:inline-block"
          >
            Request access
          </button>
          <button
            className="relative grid h-11 w-11 place-items-center rounded-full md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className={`absolute h-px w-5 bg-fg transition-transform duration-500 ${open ? 'rotate-45' : '-translate-y-[3px]'}`} />
            <span className={`absolute h-px w-5 bg-fg transition-transform duration-500 ${open ? '-rotate-45' : 'translate-y-[3px]'}`} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 -z-10 flex flex-col justify-center bg-ink/96 px-[clamp(1.25rem,6vw,3rem)] backdrop-blur-xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ul className="space-y-2">
              {SITE.nav.map((n, i) => (
                <motion.li
                  key={n.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.07, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <button
                    onClick={() => go(n.id)}
                    className="flex w-full items-baseline gap-4 border-b border-line py-5 text-left text-[2rem] font-medium tracking-tight"
                  >
                    <span className="eyebrow !text-accent">0{i + 2}</span>
                    {n.label}
                  </button>
                </motion.li>
              ))}
            </ul>
            <button
              onClick={() => go('contact')}
              className="mt-10 cursor-pointer inline-flex w-fit rounded-full bg-fg px-6 py-3 text-sm font-medium text-ink"
            >
              Request access
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

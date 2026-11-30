import { useState, type FormEvent } from 'react'
import { SITE } from '../../content/site'
import { ScrubLine } from '../ui/Reveal'

const field =
  'peer w-full border-b border-line-strong bg-transparent pb-3 pt-6 text-[1rem] text-fg outline-none transition-colors duration-500 placeholder:text-transparent focus:border-accent'
const label =
  'pointer-events-none absolute left-0 top-6 origin-left font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted transition-all duration-500 ease-out-expo peer-focus:top-0 peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-0'

/**
 * Closing contact page. It sits in normal flow after the last pinned stage, over a solid backdrop,
 * so the robot stays in its final pose behind it. Every line builds in with the scroll, like the
 * robot sections. There is no backend: sending opens the visitor's mail app with the message filled in.
 */
export function Contact() {
  const d = SITE.contact
  const c = SITE.credit
  const [sent, setSent] = useState(false)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name') ?? '').trim()
    const from = String(f.get('email') ?? '').trim()
    const message = String(f.get('message') ?? '').trim()
    const subject = `Message from ${name || 'the website'}`
    const body = `${message}\n\n— ${name}${from ? ` (${from})` : ''}`
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <section id="contact" className="relative z-10 bg-ink" aria-label="Contact">
      {/* blends the last 3D stage into the solid page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-full h-[30svh] bg-gradient-to-b from-transparent to-ink" aria-hidden />

      <div className="mx-auto grid min-h-svh max-w-[1800px] content-center gap-14 px-[clamp(1.25rem,4vw,4rem)] pb-16 pt-28 md:grid-cols-[1.05fr_0.95fr] md:gap-[clamp(3rem,7vw,8rem)] md:pt-32">
        <div className="flex flex-col">
          <ScrubLine as="p" className="eyebrow flex items-center gap-3">
            <span className="text-accent">06</span>
            <span className="h-px w-8 bg-line-strong" />
            {d.eyebrow}
          </ScrubLine>
          <h2 className="mt-5 text-[clamp(2.2rem,5vw,4.6rem)] font-medium leading-[1] tracking-[-0.035em]" aria-label={d.title.join(' ')}>
            {d.title.map((line) => (
              <ScrubLine key={line} as="span" y={44} className="block">
                <span aria-hidden>{line}</span>
              </ScrubLine>
            ))}
          </h2>
          <ScrubLine as="p" className="mt-6 max-w-[28rem] text-[clamp(0.95rem,1.05vw,1.05rem)] leading-relaxed text-muted">
            {d.sub}
          </ScrubLine>

          <div className="mt-10 max-w-[28rem] border-l border-accent/50 pl-5 md:mt-auto md:pt-14">
            <ScrubLine as="p" className="eyebrow">Designed &amp; developed by</ScrubLine>
            <ScrubLine as="p" className="mt-3 text-[clamp(1.25rem,1.8vw,1.6rem)] font-medium tracking-tight text-fg">
              {c.name}
            </ScrubLine>
            <ScrubLine as="p" className="mt-1 text-[0.92rem] leading-relaxed text-muted">
              {c.role}
            </ScrubLine>
            <ScrubLine>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-4 inline-block text-[0.92rem] text-fg underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors duration-300 hover:text-accent hover:decoration-accent"
              >
                {SITE.email}
              </a>
            </ScrubLine>
          </div>
        </div>

        <ScrubLine y={48}>
          <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-panel/60 p-[clamp(1.4rem,3vw,2.5rem)] backdrop-blur">
            <div className="grid gap-7 sm:grid-cols-2">
              <ScrubLine className="relative">
                <input id="c-name" name="name" required autoComplete="name" placeholder="Name" className={field} />
                <label htmlFor="c-name" className={label}>Name</label>
              </ScrubLine>
              <ScrubLine className="relative" lag={0.06}>
                <input id="c-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
                <label htmlFor="c-email" className={label}>Email</label>
              </ScrubLine>
            </div>
            <ScrubLine className="relative mt-7">
              <textarea id="c-message" name="message" required rows={5} placeholder="Message" className={`${field} resize-none`} />
              <label htmlFor="c-message" className={label}>Message</label>
            </ScrubLine>

            <ScrubLine className="mt-9 flex flex-col-reverse items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-h-[1.2em] text-[0.82rem] text-muted" role="status" aria-live="polite">
                {sent ? 'Your email app should open with the message ready to send.' : ''}
              </p>
              <button
                type="submit"
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-fg px-7 py-3.5 text-[0.9rem] font-medium text-ink transition-all duration-500 hover:bg-white hover:shadow-[0_0_0_6px_rgb(255_255_255/0.08)] sm:w-auto"
              >
                {d.send}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-500 group-hover:translate-x-1" aria-hidden>
                  <path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </ScrubLine>
          </form>
        </ScrubLine>
      </div>
    </section>
  )
}

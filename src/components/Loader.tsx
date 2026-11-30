import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { loadState } from '../lib/loadState'
import { SITE } from '../content/site'

/**
 * Loading screen. The robot is procedural (no model download), so the progress reflects real
 * start-up work: the 3D chunk loading, the geometry being built and the first frames compiling.
 * If a GLB is added later, feed drei's `useProgress` into loadState and this keeps working.
 */
export function Loader({ visible }: { visible: boolean }) {
  const [p, setP] = useState(0)
  useEffect(() => loadState.subscribe(setP), [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] grid place-items-center bg-ink"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-[min(78vw,20rem)] text-center">
            <div className="mb-5 flex items-end justify-center gap-4">
              <img
                src="/logo-nd.png"
                alt=""
                aria-hidden
                width={1511}
                height={768}
                className="h-16 w-auto drop-shadow-[0_0_14px_rgba(255,255,255,0.35)] md:h-20"
              />
              <span className="text-lg font-medium tracking-[0.06em] text-fg md:text-xl">
                {SITE.brand}
              </span>
            </div>
            <div className="mt-8 h-px w-full overflow-hidden bg-line-strong">
              <motion.div
                className="h-full origin-left bg-accent"
                animate={{ scaleX: Math.max(0.04, p / 100) }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <p className="eyebrow mt-4 flex justify-between">
              <span>Initialising 3D systems</span>
              <span className="tabular-nums text-fg">{Math.round(p)}%</span>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

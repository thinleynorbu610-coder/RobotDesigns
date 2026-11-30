import { motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, type ReactNode, type Ref } from 'react'

const EASE = [0.16, 1, 0.3, 1] as const

/** Fade + rise when the block scrolls into view (and again each time it returns). */
export function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.25 }}
      transition={{ duration: 1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Headline that rises word by word out of a mask. */
export function Words({
  text,
  className,
  delay = 0,
  animate,
}: {
  text: string
  className?: string
  delay?: number
  /** when provided, drives the animation explicitly instead of watching the viewport */
  animate?: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // observe the (unclipped) wrapper — the words themselves start hidden below their masks
  const inView = useInView(ref, { amount: 0.5 })
  const show = animate ?? inView
  const words = text.split(' ')
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: '115%' }}
            animate={{ y: show ? '0%' : '115%' }}
            transition={{ duration: 1.1, delay: show ? delay + i * 0.07 : 0, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/**
 * Scroll-scrubbed reveal: the line rises and sharpens as it scrolls up through the lower part of the
 * viewport, and folds away again when scrolling back — the same step-by-step feel as the robot
 * sections. `lag` delays a line that shares a row with another. Pass `progress` (with `at`) to drive
 * it from a parent instead, for content at the very end of the page that can never scroll high.
 */
export function ScrubLine({
  progress,
  at = 0,
  span = 0.16,
  lag = 0,
  y = 32,
  as = 'div',
  className,
  children,
}: {
  progress?: MotionValue<number>
  at?: number
  span?: number
  lag?: number
  y?: number
  as?: 'div' | 'li' | 'p' | 'span'
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const own = useScroll({ target: ref, offset: [`start ${0.98 - lag}`, `start ${0.78 - lag}`] }).scrollYProgress
  const range = progress ? [at, at + span] : [0, 1]
  const p = progress ?? own
  const opacity = useTransform(p, range, [0, 1])
  const ty = useTransform(p, range, [y, 0])
  const filter = useTransform(p, range, ['blur(6px)', 'blur(0px)'])
  const Tag = motion[as] as typeof motion.div
  return (
    <Tag ref={ref as Ref<HTMLDivElement>} className={className} style={still ? undefined : { opacity, y: ty, filter }}>
      {children}
    </Tag>
  )
}

import type { V3 } from '../../lib/timeline'
import type { PartBuilder } from './builder'

export type Layer = 'skeleton' | 'body' | 'armor' | 'detail'

/**
 * One independently-animated robot component.
 *
 * `build` draws the part in its OWN local space (origin = `pos`). To swap the procedural
 * robot for a real model later, keep the ids and replace what `build` produces
 * (see README → "Replacing the procedural robot with a GLB").
 */
export interface PartSpec {
  id: string
  name: string
  layer: Layer
  /** assembled position in robot space (feet at y = 0, facing +z) */
  pos: V3
  rot?: V3
  build: (b: PartBuilder) => void
  /** part follows the head when the finished robot looks around */
  head?: boolean
  /** 0..1: how much this part rises/falls with the breathing motion */
  breathe?: number
  /** skipped on the low-quality tier (small decorative parts) */
  optional?: boolean
}

export const SIDES = [
  { s: 1, k: 'L' },
  { s: -1, k: 'R' },
] as const

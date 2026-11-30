/**
 * THE SCROLL TIMELINE
 * -------------------
 * Every section reports a 0..1 progress (via GSAP ScrollTrigger, see scrollStore.ts).
 * The global timeline position is  T = (index of active section) + (its progress),
 * so T runs 0 → 6 across the page and is a pure function of scroll position.
 * Because it is a pure function, scrolling up exactly reverses scrolling down.
 *
 * Two kinds of tracks live here:
 *   BUILD_KEYS  how assembled the robot is (0 = parts floating apart, 1 = complete)
 *   CAM_KEYS    camera position / target / lens / screen offset / robot yaw
 * Tune the whole film by editing these two arrays.
 */
import { clamp, lerp } from './math'

export const SECTION_IDS = ['hero', 'anatomy', 'assembly', 'intelligence', 'engineering', 'final'] as const
export type SectionId = (typeof SECTION_IDS)[number]
export type V3 = [number, number, number]

export interface CamKey {
  at: number
  pos: V3
  target: V3
  fov: number
  /** screen-space shift as a fraction of viewport width (+ moves the robot to the right) */
  ox: number
  /** screen-space shift as a fraction of viewport height (+ moves the robot up) */
  oy: number
  /** robot yaw in radians (scroll driven; the idle spin is added on top) */
  yaw: number
}

const k = (at: number, pos: V3, target: V3, o: Partial<Pick<CamKey, 'fov' | 'ox' | 'oy' | 'yaw'>> = {}): CamKey => ({
  at, pos, target, fov: o.fov ?? 32, ox: o.ox ?? 0, oy: o.oy ?? 0, yaw: o.yaw ?? 0,
})

/** [T, build] — linear between keys; the per-part easing happens in the Robot. */
export const BUILD_KEYS: [number, number][] = [
  [0, 1],
  [1.0, 1],
  [1.34, 0], // Hero -> Anatomy: the finished robot comes apart
  [2.03, 0], // Anatomy: parts hang in space while callouts are read
  [2.97, 1], // Assembly: 5 stages (see ASSEMBLY_STAGES)
  [6, 1],
]

export const CAM_KEYS: CamKey[] = [
  // ── 1 HERO ─ heroic low angle, slow push-in
  k(0.0, [0.0, 1.2, 10.0], [0, 2.2, 0], { ox: 0.04, yaw: 0 }),
  k(1.0, [2.4, 1.9, 9.0], [0, 2.25, 0], { ox: 0.04, yaw: 0.35 }),
  // ── 2 ANATOMY ─ pull back to see the exploded view, robot nudged right of the copy
  k(1.4, [0.0, 3.1, 16.2], [0, 2.8, 0], { fov: 34, ox: 0.07, yaw: 0 }),
  k(2.0, [-1.4, 3.3, 15.8], [0, 2.8, 0], { fov: 34, ox: 0.0, yaw: 0 }),
  // ── 3 ASSEMBLY ─ the camera follows each construction stage
  k(2.25, [-3.4, 2.7, 9.8], [0, 2.5, 0], { ox: 0.08 }), // stage 2: skeleton
  k(2.5, [3.6, 2.3, 10.0], [0, 2.3, 0], { ox: 0.08 }), // stage 3: body
  k(2.75, [-2.8, 2.0, 9.8], [0, 2.2, 0], { ox: 0.08 }), // stage 4: armour
  k(3.0, [0.6, 1.8, 11.6], [0, 2.15, 0], { ox: 0.0 }), // stage 5: complete
  // ── 4 INTELLIGENCE ─ perceive (head) → reason (core) → act (hand)
  k(3.22, [1.5, 4.05, 4.6], [0, 3.98, 0], { fov: 30, ox: 0.2 }),
  k(3.58, [2.0, 3.35, 6.0], [0, 3.2, 0], { fov: 30, ox: 0.2, yaw: -0.2 }),
  k(3.88, [3.6, 2.6, 8.0], [0.5, 2.3, 0], { fov: 30, ox: 0.24, yaw: -0.1 }),
  // ── 5 ENGINEERING ─ structure (back) → actuation (knee) → sensing (foot)
  k(4.15, [-3.4, 3.0, -7.4], [0, 2.9, 0], { fov: 32, ox: 0.16, yaw: 0 }),
  k(4.55, [-3.6, 1.3, 5.6], [0, 1.2, 0], { fov: 32, ox: 0.16 }),
  k(4.85, [2.8, 0.9, 5.2], [0, 0.55, 0], { fov: 32, ox: 0.16 }),
  // ── 6 FINAL ─ dramatic wide, slow dolly
  k(5.0, [0.0, 1.6, 13.0], [0, 2.2, 0], { fov: 30, ox: 0 }),
  k(6.0, [0.0, 0.9, 10.8], [0, 2.4, 0], { fov: 30, ox: 0 }),
]

function sample<K extends { at: number }>(keys: K[], T: number, get: (k: K) => number): number {
  const n = keys.length
  if (T <= keys[0].at) return get(keys[0])
  if (T >= keys[n - 1].at) return get(keys[n - 1])
  let i = 0
  while (i < n - 2 && T >= keys[i + 1].at) i++
  const k0 = keys[i]
  const k1 = keys[i + 1]
  const h = k1.at - k0.at
  const u = (T - k0.at) / h
  const v0 = get(k0)
  const v1 = get(k1)
  // Catmull-Rom style tangents (non-uniform) → continuous camera velocity, no stop-start at keys.
  const tangent = (j: number) => {
    const a = keys[Math.max(j - 1, 0)]
    const b = keys[Math.min(j + 1, n - 1)]
    const dt = b.at - a.at
    return dt === 0 ? 0 : (get(b) - get(a)) / dt
  }
  const m0 = tangent(i) * h * 0.8
  const m1 = tangent(i + 1) * h * 0.8
  const u2 = u * u
  const u3 = u2 * u
  return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * m1
}

export function sampleBuild(T: number): number {
  const keys = BUILD_KEYS
  if (T <= keys[0][0]) return keys[0][1]
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i]
    const [b, vb] = keys[i + 1]
    if (T <= b) return lerp(va, vb, clamp((T - a) / (b - a)))
  }
  return keys[keys.length - 1][1]
}

export interface Sample {
  build: number
  pos: V3
  target: V3
  fov: number
  ox: number
  oy: number
  yaw: number
}

export function sampleTimeline(T: number, out: Sample): Sample {
  out.build = sampleBuild(T)
  out.pos[0] = sample(CAM_KEYS, T, (c) => c.pos[0])
  out.pos[1] = sample(CAM_KEYS, T, (c) => c.pos[1])
  out.pos[2] = sample(CAM_KEYS, T, (c) => c.pos[2])
  out.target[0] = sample(CAM_KEYS, T, (c) => c.target[0])
  out.target[1] = sample(CAM_KEYS, T, (c) => c.target[1])
  out.target[2] = sample(CAM_KEYS, T, (c) => c.target[2])
  out.fov = sample(CAM_KEYS, T, (c) => c.fov)
  out.ox = sample(CAM_KEYS, T, (c) => c.ox)
  out.oy = sample(CAM_KEYS, T, (c) => c.oy)
  out.yaw = sample(CAM_KEYS, T, (c) => c.yaw)
  return out
}

/** The five construction stages, expressed on the `build` axis (used by the UI and the Robot). */
export const ASSEMBLY_STAGES = [
  { id: 1, key: 'components', title: 'Components', line: 'Every part begins on its own.', from: 0 },
  { id: 2, key: 'structure', title: 'Internal structure', line: 'The skeleton finds its spine.', from: 0.07 },
  { id: 3, key: 'body', title: 'Body construction', line: 'Limbs, hands and head lock into place.', from: 0.33 },
  { id: 4, key: 'exterior', title: 'Exterior body', line: 'Armour closes around the frame.', from: 0.62 },
  { id: 5, key: 'complete', title: 'Complete', line: 'Systems online.', from: 0.93 },
] as const

export function stageForBuild(build: number): number {
  let idx = 0
  for (let i = 0; i < ASSEMBLY_STAGES.length; i++) if (build >= ASSEMBLY_STAGES[i].from) idx = i
  return idx
}

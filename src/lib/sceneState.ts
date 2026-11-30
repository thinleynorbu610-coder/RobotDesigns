/**
 * Smoothed, per-frame scene state shared by the Robot, the CameraRig and the callouts.
 * It is advanced once per frame by `stepScene` (from the R3F loop, or from a GSAP ticker in
 * the no-WebGL fallback). Everything is derived from the scroll position, so it is fully
 * reversible: scroll down builds the robot, scroll up takes it apart again.
 */
import { clamp, damp, easeInOutCubic, smoothstep } from './math'
import { prefersReducedMotion } from './quality'
import { currentT } from './scrollStore'
import { sampleTimeline, type Sample } from './timeline'

const INTRO_SECONDS = 4.2

export const scene = {
  /** smoothed timeline position */
  T: 0,
  /** assembly factor actually used for rendering: scroll build × intro */
  build: 0,
  /** 0..1 — how "alive" the robot is (breathing, eyes, spin) */
  life: 0,
  time: 0,
  intro: 0,
  introStarted: false,
  introElapsed: 0,
  yaw: 0,
  autoYaw: 0,
  aspect: 1.6,
  sample: { build: 1, pos: [0, 0, 10], target: [0, 2, 0], fov: 32, ox: 0, oy: 0, yaw: 0 } as Sample,
  /** direct (unsmoothed) T — useful for tests */
  rawT: 0,
}

if (import.meta.env.DEV) (window as unknown as { __scene?: typeof scene }).__scene = scene

export function startIntro() {
  scene.introStarted = true
  scene.introElapsed = prefersReducedMotion() ? INTRO_SECONDS : 0
}

export function stepScene(rawDt: number, aspect: number) {
  const dt = Math.min(rawDt, 0.1)
  scene.aspect = aspect
  scene.time += dt

  const target = currentT()
  scene.rawT = target
  // Light inertia: the film follows the scroll with a soft ease, in both directions.
  scene.T = Math.abs(target - scene.T) < 1e-4 ? target : damp(scene.T, target, 7.5, dt)

  if (scene.introStarted) scene.introElapsed = Math.min(INTRO_SECONDS, scene.introElapsed + dt)
  const introT = scene.introStarted ? clamp(scene.introElapsed / INTRO_SECONDS) : 0
  scene.intro = easeInOutCubic(introT)

  sampleTimeline(scene.T, scene.sample)
  scene.build = scene.sample.build * scene.intro

  // life: breathing / eye light / idle spin only when (almost) fully assembled
  scene.life = smoothstep(0.94, 1.0, scene.build)

  // yaw = scripted yaw + gentle idle sway + endless slow spin in the final scene
  const spinW = smoothstep(5.15, 5.5, scene.T) * scene.life
  if (spinW > 0.02) scene.autoYaw += dt * 0.3 * spinW
  else scene.autoYaw = damp(scene.autoYaw, Math.round(scene.autoYaw / (Math.PI * 2)) * Math.PI * 2, 1.4, dt)
  const sway = Math.sin(scene.time * 0.35) * 0.1 * scene.life
  scene.yaw = scene.sample.yaw + scene.autoYaw + sway
}

export function framingScale(aspect: number): number {
  // Narrow (portrait) screens need the camera further back to keep the robot in frame.
  if (aspect >= 1.3) return 1
  return 1 + clamp((1.3 - aspect) / 0.85) * 0.95
}

/**
 * Portrait only: from the Intelligence section on, the copy sits in the lower half of the
 * screen, so the robot is pulled back (`zoom`) and lifted (`oy`) into the upper half.
 */
export function portraitFocus(T: number): { zoom: number; oy: number } {
  const on = smoothstep(2.9, 3.25, T)
  const closeUp = on * (1 - smoothstep(4.9, 5.0, T))
  return { zoom: 1 + 0.68 * closeUp, oy: 0.07 + 0.14 * on + 0.04 * closeUp }
}

/** how far apart the exploded parts spread (smaller on narrow screens so they stay in frame) */
export function spreadScale(aspect: number): number {
  if (aspect >= 1.3) return 1
  return 0.5 + clamp((aspect - 0.4) / 0.9) * 0.5
}

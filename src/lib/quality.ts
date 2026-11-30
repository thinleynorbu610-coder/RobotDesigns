/**
 * Adaptive quality. One tier is chosen at start-up from the device, and the
 * <PerformanceMonitor> in the scene can step the pixel ratio down at runtime.
 */
export type Tier = 'high' | 'medium' | 'low'

export interface TierSettings {
  dpr: [number, number]
  particles: number
  contactShadows: boolean
  shadowRes: number
  physicalMaterials: boolean
  segments: number // radial segments for round geometry
  envRes: number
}

export const TIER_SETTINGS: Record<Tier, TierSettings> = {
  high: { dpr: [1, 2], particles: 650, contactShadows: true, shadowRes: 512, physicalMaterials: true, segments: 32, envRes: 256 },
  medium: { dpr: [1, 1.5], particles: 320, contactShadows: true, shadowRes: 256, physicalMaterials: false, segments: 24, envRes: 128 },
  low: { dpr: [1, 1.25], particles: 140, contactShadows: false, shadowRes: 128, physicalMaterials: false, segments: 16, envRes: 128 },
}

export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'medium'
  const width = window.innerWidth
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const nav = navigator as Navigator & { deviceMemory?: number }
  const memory = nav.deviceMemory ?? 8
  const cores = navigator.hardwareConcurrency ?? 8

  if (width < 700 || (coarse && memory <= 4)) return 'low'
  if (width < 1100 || coarse || memory <= 4 || cores <= 4) return 'medium'
  return 'high'
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    return !!gl
  } catch {
    return false
  }
}

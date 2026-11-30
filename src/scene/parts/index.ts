import { Euler, Quaternion, Vector3 } from 'three'
import { seeded } from '../../lib/math'
import { PartBuilder, type BuiltMesh } from './builder'
import type { Layer, PartSpec } from './types'
import { skeleton } from './skeleton'
import { body } from './body'
import { armor } from './armor'
import { details } from './details'

/**
 * Assembly choreography on the `build` axis (0..1). Parts in a layer are staggered inside the
 * layer's window in array order, which is also the order they should visually arrive.
 * Windows overlap slightly so one stage flows into the next.
 */
const LAYER_WINDOW: Record<Layer, { from: number; to: number; dur: number }> = {
  skeleton: { from: 0.05, to: 0.36, dur: 0.5 },
  body: { from: 0.31, to: 0.66, dur: 0.5 },
  armor: { from: 0.6, to: 0.93, dur: 0.46 },
  detail: { from: 0.9, to: 1.0, dur: 0.85 },
}

/**
 * Exploded-view layout. Each layer separates from the body in its own way, like a product
 * exploded diagram: the skeleton recedes, the body stays near, the armour peels forward
 * and the small details drift furthest toward the camera.
 *   radial: distance pushed away from the body axis (world units)
 *   z:      push along the view axis (+ toward camera)
 */
const LAYER_SPREAD: Record<Layer, { radial: [number, number]; z: number }> = {
  skeleton: { radial: [0.9, 1.5], z: -1.4 },
  body: { radial: [1.4, 2.2], z: 0.1 },
  armor: { radial: [1.8, 2.7], z: 1.15 },
  detail: { radial: [2.2, 3.0], z: 1.8 },
}

export interface RobotPart {
  spec: PartSpec
  meshes: BuiltMesh[]
  /** assembled transform */
  pos: Vector3
  quat: Quaternion
  /** floating (exploded) transform */
  fPos: Vector3
  fQuat: Quaternion
  /** build window */
  start: number
  end: number
  /** float motion */
  floatAmp: number
  floatSpeed: number
  floatPhase: number
}

const CENTER = new Vector3(0, 2.15, 0)

export function buildRobotParts(segments: number, lowTier: boolean): RobotPart[] {
  const specs = [...skeleton, ...body, ...armor, ...details].filter((s) => !(lowTier && s.optional))

  const byLayer = new Map<Layer, PartSpec[]>()
  specs.forEach((s) => byLayer.set(s.layer, [...(byLayer.get(s.layer) ?? []), s]))

  return specs.map((spec) => {
    const rand = seeded(spec.id)
    const list = byLayer.get(spec.layer)!
    const idx = list.indexOf(spec)
    const w = LAYER_WINDOW[spec.layer]
    const span = w.to - w.from
    const dur = span * w.dur
    const start = w.from + (list.length > 1 ? (span - dur) * (idx / (list.length - 1)) : 0)

    const builder = new PartBuilder(segments)
    spec.build(builder)

    const pos = new Vector3(...spec.pos)
    const quat = new Quaternion().setFromEuler(new Euler(...(spec.rot ?? [0, 0, 0])))

    // Floating pose: push sideways (radially from the body axis), gently up/down, plus layer depth.
    const dir = new Vector3(pos.x, (pos.y - CENTER.y) * 0.3, 0)
    if (Math.abs(dir.x) < 0.25) dir.x = (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.5) // on-axis parts pick a side
    dir.normalize()
    const sp = LAYER_SPREAD[spec.layer]
    const dist = sp.radial[0] + (sp.radial[1] - sp.radial[0]) * rand()
    const fPos = pos.clone().addScaledVector(dir, dist)
    fPos.y += (rand() - 0.5) * 0.6
    fPos.z += sp.z + (rand() - 0.5) * 0.8
    fPos.y = Math.min(Math.max(fPos.y, 0.3), 5.4)

    // modest tumble so parts stay recognisable
    const tumble = new Euler((rand() - 0.5) * 0.9, (rand() - 0.5) * 1.3, (rand() - 0.5) * 0.9)
    const fQuat = new Quaternion().setFromEuler(tumble).multiply(quat)

    return {
      spec,
      meshes: builder.build(),
      pos,
      quat,
      fPos,
      fQuat,
      start,
      end: start + dur,
      floatAmp: 0.07 + rand() * 0.12,
      floatSpeed: 0.35 + rand() * 0.5,
      floatPhase: rand() * Math.PI * 2,
    }
  })
}

export function disposeRobotParts(parts: RobotPart[]) {
  parts.forEach((p) => p.meshes.forEach((m) => m.geometry.dispose()))
}

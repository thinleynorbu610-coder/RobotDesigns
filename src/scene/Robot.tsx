import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Euler, Group, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { buildRobotParts, disposeRobotParts } from './parts'
import { CORE_OFF, CORE_ON, EYE_OFF, EYE_ON, createMaterials } from './parts/materials'
import { clamp, easeInOutCubic, smoothstep } from '../lib/math'
import { scene, spreadScale } from '../lib/sceneState'
import { TIER_SETTINGS, type Tier } from '../lib/quality'
import { CALLOUTS } from '../content/callouts'
import { calloutEls } from '../lib/calloutRegistry'

const HEAD_PIVOT = new Vector3(0, 3.78, 0)

// scratch objects (no per-frame allocation)
const vPos = new Vector3()
const vTmp = new Vector3()
const qA = new Quaternion()
const qB = new Quaternion()
const eA = new Euler()
const vProj = new Vector3()

export function Robot({ tier, onBuilt }: { tier: Tier; onBuilt?: () => void }) {
  const cfg = TIER_SETTINGS[tier]
  const { camera, size } = useThree()
  const root = useRef<Group>(null)
  const groups = useRef<(Group | null)[]>([])

  const parts = useMemo(() => buildRobotParts(cfg.segments, tier === 'low'), [cfg.segments, tier])
  const materials = useMemo(() => createMaterials(cfg.physicalMaterials), [cfg.physicalMaterials])

  useEffect(() => {
    onBuilt?.()
  }, [onBuilt])

  useEffect(
    () => () => {
      disposeRobotParts(parts)
      Object.values(materials).forEach((m) => m.dispose())
    },
    [parts, materials],
  )

  // callout anchors → part index lookup
  const calloutParts = useMemo(
    () => CALLOUTS.map((c) => ({ def: c, index: parts.findIndex((p) => p.spec.id === c.partId) })),
    [parts],
  )

  useFrame(() => {
    const { build, life, time } = scene
    const spread = spreadScale(scene.aspect)
    const rootGroup = root.current
    if (!rootGroup) return
    rootGroup.rotation.y = scene.yaw

    // systems coming online
    const pulse = 0.88 + 0.12 * Math.sin(time * 2.2)
    materials.eye.color.lerpColors(EYE_OFF, EYE_ON, life * pulse)
    materials.core.color.lerpColors(CORE_OFF, CORE_ON, life * (0.82 + 0.18 * Math.sin(time * 1.4 + 1)))

    const breath = Math.sin(time * 1.55) * 0.5 + 0.5
    const headYaw = Math.sin(time * 0.5) * 0.22 * life
    const headPitch = Math.sin(time * 0.37 + 1) * 0.05 * life
    qB.setFromEuler(eA.set(headPitch, headYaw, 0))

    for (let i = 0; i < parts.length; i++) {
      const g = groups.current[i]
      if (!g) continue
      const p = parts[i]

      const raw = clamp((build - p.start) / (p.end - p.start))
      const t = easeInOutCubic(raw)
      const f = 1 - t

      // position: float pose → assembled pose, with a small lifted arc in between
      vPos.copy(p.pos)
      vPos.x += (p.fPos.x - p.pos.x) * spread * f
      vPos.y += (p.fPos.y - p.pos.y) * spread * f + Math.sin(Math.PI * t) * 0.3
      vPos.z += (p.fPos.z - p.pos.z) * spread * f

      // idle float while detached
      if (f > 0.001) {
        const a = time * p.floatSpeed + p.floatPhase
        vPos.y += Math.sin(a) * p.floatAmp * f
        vPos.x += Math.cos(a * 0.7) * p.floatAmp * 0.5 * f
        qA.slerpQuaternions(p.fQuat, p.quat, t)
        if (f > 0.01) {
          eA.set(Math.sin(a * 0.8) * 0.1 * f, Math.cos(a * 0.6) * 0.14 * f, 0)
          qA.multiply(new Quaternion().setFromEuler(eA))
        }
      } else {
        qA.copy(p.quat)
      }

      if (life > 0.001) {
        vPos.y += (p.spec.breathe ?? 0) * life * breath * 0.012
        if (p.spec.head) {
          // rotate about the neck pivot so the whole head assembly turns together
          vTmp.copy(vPos).sub(HEAD_PIVOT).applyQuaternion(qB)
          vPos.copy(HEAD_PIVOT).add(vTmp)
          qA.premultiply(qB)
        }
      }

      g.position.copy(vPos)
      g.quaternion.copy(qA)
    }

    updateCallouts(rootGroup, camera as PerspectiveCamera, size, groups.current, calloutParts)
  }, -10)

  return (
    <group ref={root}>
      {parts.map((p, i) => (
        <group key={p.spec.id} ref={(el) => void (groups.current[i] = el)} name={p.spec.id}>
          {p.meshes.map((m, j) => (
            <mesh key={j} geometry={m.geometry} material={materials[m.mat]} />
          ))}
        </group>
      ))}
    </group>
  )
}

/**
 * Projects each callout's anchor to screen space, then parks its label in a left/right column,
 * spreading labels vertically so they never overlap. Everything is written straight into the DOM.
 */
const placed: { id: string; x: number; y: number; vis: number; side: 'left' | 'right'; ly: number }[] = []

function updateCallouts(
  rootGroup: Group,
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  groups: (Group | null)[],
  list: { def: (typeof CALLOUTS)[number]; index: number }[],
) {
  const T = scene.T
  // compact = phones and portrait tablets: short labels (title only) pinned to the screen edges
  const narrow = size.width < 768 || size.width / size.height < 1.2
  const labelW = narrow ? 131 : 240
  rootGroup.updateMatrixWorld(true)
  camera.updateMatrixWorld()
  placed.length = 0

  for (const { def, index } of list) {
    const nodes = calloutEls.get(def.id)
    if (!nodes) continue
    const g = groups[index]
    // visible only while the robot is exploded during Anatomy
    const vis = smoothstep(def.at, def.at + 0.05, T) * (1 - smoothstep(2.0, 2.07, T))
    if (!g || vis < 0.01) {
      if (nodes.root.dataset.on !== '0') {
        nodes.root.style.opacity = '0'
        nodes.root.style.visibility = 'hidden'
        nodes.root.dataset.on = '0'
      }
      continue
    }
    g.updateWorldMatrix(true, false)
    vProj.set(def.anchor[0], def.anchor[1], def.anchor[2]).applyMatrix4(g.matrixWorld).project(camera)
    if (vProj.z > 1) continue
    placed.push({
      id: def.id,
      x: (vProj.x * 0.5 + 0.5) * size.width,
      y: (-vProj.y * 0.5 + 0.5) * size.height,
      vis,
      side: def.side,
      ly: 0,
    })
  }

  // column layout: label x is fixed per side, label y is the anchor y pushed apart by a minimum gap
  const gap = narrow ? 34 : 84
  const top = narrow ? 84 : 100
  const bottom = size.height - (narrow ? 90 : 90)
  for (const side of ['left', 'right'] as const) {
    const col = placed.filter((p) => p.side === side).sort((a, b) => a.y - b.y)
    let prev = top - gap
    for (const p of col) {
      p.ly = Math.min(Math.max(p.y, prev + gap, top), bottom)
      prev = p.ly
    }
    // if the stack ran off the bottom, push back up
    let next = bottom + gap
    for (let i = col.length - 1; i >= 0; i--) {
      col[i].ly = Math.min(col[i].ly, next - gap)
      next = col[i].ly
    }
  }

  // inner edge of each label column (the edge facing the robot), kept fully on screen
  const colLeftEdge = Math.max(narrow ? 0 : size.width * 0.225, 14 + labelW)
  const colRightEdge = Math.min(narrow ? size.width : size.width * 0.775, size.width - 14 - labelW)

  for (const p of placed) {
    const nodes = calloutEls.get(p.id)!
    const labelX = p.side === 'left' ? colLeftEdge : colRightEdge
    const dx = labelX - p.x
    const dy = p.ly - p.y
    const len = Math.hypot(dx, dy)
    nodes.root.style.visibility = 'visible'
    nodes.root.style.opacity = String(p.vis)
    nodes.root.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`
    nodes.line.style.width = `${len.toFixed(1)}px`
    nodes.line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`
    nodes.label.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) translateY(-50%)${p.side === 'left' ? ' translateX(-100%)' : ''}`
    nodes.root.dataset.on = '1'
  }
}

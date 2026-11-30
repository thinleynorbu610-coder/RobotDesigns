/** STAGE 2 — the internal structure: spine, ribs, power core, joints and the long bones. */
import { SIDES, type PartSpec } from './types'
import type { PartBuilder } from './builder'

const PI = Math.PI

function ball(b: PartBuilder, r: number, axis: 'x' | 'z' = 'x') {
  b.sphere('graphite', r)
  b.torus('chrome', r * 1.12, r * 0.13, { rot: axis === 'x' ? [0, PI / 2, 0] : [0, 0, 0] })
  b.cyl('chrome', r * 0.3, r * 0.3, r * 3.1, { rot: axis === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0] })
  b.cyl('black', r * 0.62, r * 0.62, r * 0.5, { pos: axis === 'x' ? [r * 1.25, 0, 0] : [0, 0, r * 1.25], rot: axis === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0] })
  b.cyl('black', r * 0.62, r * 0.62, r * 0.5, { pos: axis === 'x' ? [-r * 1.25, 0, 0] : [0, 0, -r * 1.25], rot: axis === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0] })
}

function hinge(b: PartBuilder, r: number, w: number) {
  b.cyl('graphite', r, r, w, { rot: [0, 0, PI / 2] })
  b.cyl('chrome', r * 0.55, r * 0.55, w + 0.06, { rot: [0, 0, PI / 2] })
  b.torus('chrome', r * 1.02, r * 0.1, { pos: [w / 2, 0, 0], rot: [0, PI / 2, 0] })
  b.torus('chrome', r * 1.02, r * 0.1, { pos: [-w / 2, 0, 0], rot: [0, PI / 2, 0] })
}

export const skeleton: PartSpec[] = [
  {
    id: 'spine',
    name: 'Spine',
    layer: 'skeleton',
    pos: [0, 2.83, -0.06],
    breathe: 0.5,
    build: (b) => {
      for (let i = 0; i < 7; i++) {
        const y = -0.58 + i * 0.193
        const r = 0.12 + 0.012 * Math.sin(i * 0.9)
        b.cyl('graphite', r, r, 0.105, { pos: [0, y, 0] })
        b.cyl('black', r * 0.78, r * 0.78, 0.09, { pos: [0, y + 0.097, 0] })
      }
      b.cyl('chrome', 0.04, 0.04, 1.36)
      for (const s of [-1, 1]) {
        b.cyl('black', 0.022, 0.022, 1.28, { pos: [s * 0.155, 0, -0.03] })
        b.cyl('chrome', 0.017, 0.017, 0.52, { pos: [s * 0.21, -0.42, 0.02] })
        b.cyl('graphite', 0.032, 0.032, 0.34, { pos: [s * 0.21, -0.54, 0.02] })
      }
    },
  },
  {
    id: 'ribcage',
    name: 'Rib frame',
    layer: 'skeleton',
    pos: [0, 3.14, 0.02],
    breathe: 1,
    build: (b) => {
      for (let i = 0; i < 5; i++) {
        const y = -0.3 + i * 0.15
        const R = 0.5 - 0.035 * Math.abs(i - 3)
        b.torus('graphite', R, 0.028, { pos: [0, y, 0], rot: [PI / 2, 0, 0], scale: [1, 0.66, 1] }, PI * 1.62, PI / 2)
      }
      b.between('chrome', [0, -0.34, 0.31], [0, 0.34, 0.3], 0.03)
      b.sphere('chrome', 0.05, { pos: [0, 0.36, 0.3] })
    },
  },
  {
    id: 'core',
    name: 'Power core',
    layer: 'skeleton',
    pos: [0, 3.2, 0.2],
    breathe: 1,
    build: (b) => {
      b.sphere('core', 0.095)
      b.torus('chrome', 0.15, 0.016, { rot: [0, 0, 0] })
      b.torus('chrome', 0.15, 0.016, { rot: [PI / 2, 0, 0] })
      b.cyl('graphite', 0.19, 0.19, 0.05, { pos: [0, 0, -0.07], rot: [PI / 2, 0, 0] })
      b.cyl('black', 0.07, 0.07, 0.14, { pos: [0, 0, -0.14], rot: [PI / 2, 0, 0] })
    },
  },
  ...SIDES.flatMap(({ s, k }): PartSpec[] => [
    {
      id: `shoulder-joint-${k}`,
      name: 'Shoulder actuator',
      layer: 'skeleton',
      pos: [s * 0.86, 3.4, 0],
      build: (b) => ball(b, 0.17),
    },
    {
      id: `hip-joint-${k}`,
      name: 'Hip actuator',
      layer: 'skeleton',
      pos: [s * 0.3, 2.02, 0],
      build: (b) => ball(b, 0.16),
    },
    {
      id: `humerus-${k}`,
      name: 'Humerus',
      layer: 'skeleton',
      pos: [s * 0.93, 3.01, 0],
      rot: [0, 0, s * 0.128],
      build: (b) => {
        b.cyl('chrome', 0.045, 0.045, 0.7)
        b.cyl('graphite', 0.07, 0.07, 0.4, { pos: [0, 0.12, 0] })
        b.between('chrome', [0.07, 0.3, 0.02], [0.07, -0.22, 0.02], 0.016)
      },
    },
    {
      id: `elbow-joint-${k}`,
      name: 'Elbow joint',
      layer: 'skeleton',
      pos: [s * 0.98, 2.62, 0],
      build: (b) => hinge(b, 0.105, 0.2),
    },
    {
      id: `forearm-rod-${k}`,
      name: 'Radius',
      layer: 'skeleton',
      pos: [s * 1.01, 2.24, 0],
      rot: [0, 0, s * 0.079],
      build: (b) => {
        b.cyl('chrome', 0.04, 0.032, 0.68)
        b.between('chrome', [-0.06, 0.25, 0.03], [-0.04, -0.25, 0.03], 0.014)
        b.cyl('graphite', 0.055, 0.055, 0.26, { pos: [0, 0.14, 0] })
      },
    },
    {
      id: `wrist-joint-${k}`,
      name: 'Wrist joint',
      layer: 'skeleton',
      pos: [s * 1.04, 1.84, 0],
      build: (b) => ball(b, 0.075),
    },
    {
      id: `femur-${k}`,
      name: 'Femur',
      layer: 'skeleton',
      pos: [s * 0.31, 1.56, 0],
      rot: [0, 0, s * 0.02],
      build: (b) => {
        b.cyl('chrome', 0.06, 0.055, 0.86)
        b.cyl('graphite', 0.09, 0.09, 0.5, { pos: [0, 0.14, 0] })
        b.between('chrome', [0.12, 0.34, 0.06], [0.1, -0.32, 0.06], 0.02)
      },
    },
    {
      id: `knee-joint-${k}`,
      name: 'Knee actuator',
      layer: 'skeleton',
      pos: [s * 0.32, 1.1, 0.01],
      build: (b) => hinge(b, 0.15, 0.3),
    },
    {
      id: `tibia-${k}`,
      name: 'Tibia',
      layer: 'skeleton',
      pos: [s * 0.315, 0.73, 0],
      build: (b) => {
        b.cyl('chrome', 0.055, 0.045, 0.7)
        b.cyl('graphite', 0.075, 0.075, 0.34, { pos: [0, 0.14, 0] })
        b.between('chrome', [0.09, 0.3, -0.07], [0.07, -0.28, -0.05], 0.018)
      },
    },
    {
      id: `ankle-joint-${k}`,
      name: 'Ankle joint',
      layer: 'skeleton',
      pos: [s * 0.31, 0.33, 0],
      build: (b) => hinge(b, 0.095, 0.2),
    },
  ]),
]

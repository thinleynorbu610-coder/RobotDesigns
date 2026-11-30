/** STAGE 3 — body construction: chest, waist, pelvis, neck, head, arms, hands, legs and feet. */
import { SIDES, type PartSpec } from './types'
import type { PartBuilder } from './builder'
import type { V3 } from '../../lib/timeline'

const PI = Math.PI

function finger(b: PartBuilder, x: number, lengths: number[], curl: number[], z = 0.0) {
  let p: V3 = [x, 0.05, z]
  b.sphere('chrome', 0.0195, { pos: p })
  lengths.forEach((len, i) => {
    const th = curl[i]
    const d: V3 = [0, -Math.cos(th), Math.sin(th)]
    const q: V3 = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len]
    b.between('graphite', p, q, 0.0165 - i * 0.0012)
    b.sphere(i === lengths.length - 1 ? 'black' : 'chrome', i === lengths.length - 1 ? 0.0155 : 0.0175, { pos: q })
    p = q
  })
}

export const body: PartSpec[] = [
  {
    id: 'abdomen',
    name: 'Waist',
    layer: 'body',
    pos: [0, 2.57, 0],
    breathe: 0.4,
    build: (b) => {
      for (let i = 0; i < 5; i++) {
        const y = -0.2 + i * 0.1
        b.cyl('graphite', 0.265, 0.265, 0.062, { pos: [0, y, 0], scale: [1, 1, 0.78] })
        b.torus('black', 0.262, 0.026, { pos: [0, y + 0.05, 0], rot: [PI / 2, 0, 0], scale: [1, 0.78, 1] })
      }
    },
  },
  {
    id: 'pelvis',
    name: 'Pelvis',
    layer: 'body',
    pos: [0, 2.12, 0],
    build: (b) => {
      b.box('graphite', [0.8, 0.32, 0.46], { pos: [0, 0.02, 0] }, 0.11)
      b.box('graphite', [0.34, 0.22, 0.3], { pos: [0, -0.2, 0.02] }, 0.07)
      b.box('black', [0.66, 0.05, 0.42], { pos: [0, 0.18, 0] }, 0.02)
      for (const s of [-1, 1]) b.cyl('black', 0.18, 0.18, 0.1, { pos: [s * 0.36, -0.1, 0], rot: [0, 0, PI / 2] })
      b.box('chrome', [0.3, 0.02, 0.02], { pos: [0, 0.1, 0.235] }, 0.005)
    },
  },
  {
    id: 'chest',
    name: 'Torso',
    layer: 'body',
    pos: [0, 3.14, 0],
    breathe: 1,
    build: (b) => {
      b.box('graphite', [1.08, 0.52, 0.6], { pos: [0, 0.1, 0] }, 0.16)
      b.box('graphite', [0.78, 0.34, 0.5], { pos: [0, -0.26, 0] }, 0.12)
      b.box('black', [0.9, 0.46, 0.1], { pos: [0, 0.1, -0.29] }, 0.04)
      for (const s of [-1, 1]) {
        b.cyl('black', 0.2, 0.2, 0.17, { pos: [s * 0.55, 0.2, 0], rot: [0, 0, PI / 2] })
        b.box('black', [0.02, 0.3, 0.3], { pos: [s * 0.4, -0.22, 0] }, 0.005)
      }
      for (let i = 0; i < 6; i++) b.box('black', [0.5, 0.014, 0.02], { pos: [0, -0.4 + i * 0.045, 0.255] }, 0.004)
      b.cyl('black', 0.18, 0.18, 0.06, { pos: [0, 0.06, 0.29], rot: [PI / 2, 0, 0] })
    },
  },
  {
    id: 'neck',
    name: 'Neck',
    layer: 'body',
    pos: [0, 3.72, 0],
    build: (b) => {
      b.cyl('chrome', 0.06, 0.06, 0.22)
      for (let i = 0; i < 4; i++) b.cyl('black', 0.098, 0.098, 0.034, { pos: [0, -0.08 + i * 0.055, 0] })
      for (const s of [-1, 1]) b.between('graphite', [s * 0.07, -0.1, -0.06], [s * 0.05, 0.12, -0.08], 0.018)
    },
  },
  {
    id: 'head',
    name: 'Head',
    layer: 'body',
    head: true,
    pos: [0, 4.05, 0],
    build: (b) => {
      b.box('graphite', [0.44, 0.46, 0.46], { pos: [0, 0.01, 0] }, 0.13)
      b.box('black', [0.3, 0.13, 0.34], { pos: [0, -0.27, 0.02] }, 0.045)
      b.cyl('black', 0.115, 0.115, 0.1, { pos: [0, 0.02, -0.27], rot: [PI / 2, 0, 0] })
      b.sphere('chrome', 0.03, { pos: [0, -0.03, -0.33] })
    },
  },
  ...SIDES.flatMap(({ s, k }): PartSpec[] => [
    {
      id: `upper-arm-${k}`,
      name: 'Upper arm',
      layer: 'body',
      pos: [s * 0.93, 3.01, 0],
      rot: [0, 0, s * 0.128],
      build: (b) => {
        b.limb('graphite', 0.125, 0.105, 0.72, {}, 0.012)
        for (const y of [-0.3, 0.3]) b.cyl('black', 0.13, 0.13, 0.03, { pos: [0, y, 0] })
        b.box('black', [0.03, 0.34, 0.1], { pos: [-s * 0.11, 0.0, 0] }, 0.01)
      },
    },
    {
      id: `forearm-${k}`,
      name: 'Forearm',
      layer: 'body',
      pos: [s * 1.01, 2.24, 0],
      rot: [0, 0, s * 0.079],
      build: (b) => {
        b.limb('graphite', 0.11, 0.074, 0.7, {}, 0.018)
        b.cyl('black', 0.088, 0.088, 0.06, { pos: [0, -0.34, 0] })
        b.cyl('black', 0.115, 0.115, 0.03, { pos: [0, 0.32, 0] })
      },
    },
    {
      id: `palm-${k}`,
      name: 'Palm',
      layer: 'body',
      pos: [s * 1.045, 1.69, 0],
      rot: [0, 0, s * 0.03],
      build: (b) => {
        b.box('graphite', [0.17, 0.19, 0.09], {}, 0.03)
        b.box('chrome', [0.11, 0.13, 0.012], { pos: [0, 0, -0.049] }, 0.004)
        b.cyl('black', 0.075, 0.075, 0.05, { pos: [0, 0.115, 0] })
      },
    },
    {
      id: `fingers-${k}`,
      name: 'Fingers',
      layer: 'body',
      pos: [s * 1.045, 1.55, 0],
      build: (b) => {
        const xs = [-0.058, -0.02, 0.02, 0.058]
        const len = [[0.075, 0.062, 0.05], [0.085, 0.07, 0.055], [0.08, 0.066, 0.052], [0.065, 0.054, 0.044]]
        xs.forEach((x, i) => finger(b, x, len[i], [0.12 + i * 0.02, 0.5, 0.82], 0.0))
        // thumb: starts at the inner front corner and sweeps forward
        const base: V3 = [-s * 0.085, 0.07, 0.03]
        const mid: V3 = [-s * 0.115, 0.0, 0.07]
        const tip: V3 = [-s * 0.1, -0.06, 0.11]
        b.sphere('chrome', 0.022, { pos: base })
        b.between('graphite', base, mid, 0.019)
        b.sphere('chrome', 0.0185, { pos: mid })
        b.between('graphite', mid, tip, 0.016)
        b.sphere('black', 0.0155, { pos: tip })
      },
    },
    {
      id: `thigh-${k}`,
      name: 'Thigh',
      layer: 'body',
      pos: [s * 0.31, 1.56, 0],
      rot: [0, 0, s * 0.02],
      build: (b) => {
        b.limb('graphite', 0.155, 0.118, 0.88, {}, 0.012)
        for (const y of [-0.36, 0.0, 0.36]) b.cyl('black', 0.16, 0.16, 0.026, { pos: [0, y, 0] })
      },
    },
    {
      id: `shin-${k}`,
      name: 'Shin',
      layer: 'body',
      pos: [s * 0.315, 0.73, 0],
      build: (b) => {
        b.limb('graphite', 0.118, 0.07, 0.74, {}, 0.032)
        b.cyl('black', 0.12, 0.12, 0.028, { pos: [0, 0.35, 0] })
        b.cyl('black', 0.078, 0.078, 0.05, { pos: [0, -0.34, 0] })
      },
    },
    {
      id: `foot-${k}`,
      name: 'Foot',
      layer: 'body',
      pos: [s * 0.31, 0.1, 0.12],
      build: (b) => {
        b.box('graphite', [0.2, 0.12, 0.5], { pos: [0, 0.03, 0] }, 0.05)
        b.box('black', [0.22, 0.05, 0.54], { pos: [0, -0.05, 0] }, 0.025)
        b.cyl('graphite', 0.065, 0.075, 0.2, { pos: [0, 0.19, -0.12] })
        b.box('graphite', [0.17, 0.07, 0.16], { pos: [0, 0.07, 0.24] }, 0.03)
      },
    },
  ]),
]

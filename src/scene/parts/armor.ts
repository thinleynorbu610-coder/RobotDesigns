/**
 * STAGE 4 — the exterior: brushed-silver armour panels. Every panel is a thick shell
 * (cap / shell / plate), never a single sheet, so edges catch the light like machined metal.
 * Angle convention for caps & shells: phi 0 = front (+z), +π/2 = +x.
 */
import { SIDES, type PartSpec } from './types'

const PI = Math.PI

export const armor: PartSpec[] = [
  {
    id: 'back-module',
    name: 'Power module',
    layer: 'armor',
    pos: [0, 3.1, -0.4],
    breathe: 1,
    build: (b) => {
      b.box('silver', [0.62, 0.82, 0.17], {}, 0.07)
      b.box('graphite', [0.42, 0.6, 0.05], { pos: [0, 0, -0.1] }, 0.02)
      for (let i = 0; i < 7; i++) b.box('black', [0.46, 0.014, 0.02], { pos: [0, -0.26 + i * 0.085, -0.115] }, 0.004)
      for (const s of [-1, 1]) {
        b.cyl('graphite', 0.07, 0.085, 0.2, { pos: [s * 0.2, -0.46, -0.04] })
        b.cyl('black', 0.05, 0.05, 0.03, { pos: [s * 0.2, -0.57, -0.04] })
      }
    },
  },
  ...SIDES.map(({ s, k }): PartSpec => ({
    id: `chest-plate-${k}`,
    name: 'Chest plate',
    layer: 'armor',
    pos: [0, 3.2, 0],
    breathe: 1,
    build: (b) => {
      // an angled breastplate half: chamfered shoulder line, tapering to the waist
      const o: [number, number][] = [[0.03, 0.3], [0.44, 0.29], [0.57, 0.2], [0.55, -0.02], [0.44, -0.2], [0.03, -0.2]]
      b.plate('silver', o.map(([x, y]) => [x * s, y] as [number, number]), 0.07, 0.022, { pos: [0, 0.0, 0.4], rot: [-0.06, s * 0.15, 0] })
      b.box('graphite', [0.4, 0.012, 0.02], { pos: [s * 0.3, -0.08, 0.455], rot: [0, s * 0.15, 0] }, 0.003)
    },
  })),
  {
    id: 'chest-lower',
    name: 'Lower chest plate',
    layer: 'armor',
    pos: [0, 2.93, 0.33],
    breathe: 0.8,
    build: (b) => {
      b.plate('silver', [[-0.34, 0.1], [0.34, 0.1], [0.27, -0.12], [0.1, -0.16], [-0.1, -0.16], [-0.27, -0.12]], 0.06, 0.02, { rot: [0.12, 0, 0] })
    },
  },
  {
    id: 'chest-back',
    name: 'Back plate',
    layer: 'armor',
    pos: [0, 3.2, -0.36],
    breathe: 1,
    build: (b) => {
      b.plate('silver', [[-0.5, 0.3], [0.5, 0.3], [0.56, 0.18], [0.44, -0.3], [-0.44, -0.3], [-0.56, 0.18]], 0.06, 0.02)
    },
  },
  {
    id: 'ab-guard',
    name: 'Abdominal guard',
    layer: 'armor',
    pos: [0, 2.6, 0.13],
    breathe: 0.4,
    build: (b) => {
      b.shell('silver', 0.31, 0.27, 0.34, 0.03, { scale: [1, 1, 0.8] }, -0.75, 1.5, 0.015)
      b.box('graphite', [0.26, 0.012, 0.02], { pos: [0, 0.02, 0.24] }, 0.003)
    },
  },
  {
    id: 'collar',
    name: 'Collar ring',
    layer: 'armor',
    pos: [0, 3.55, -0.01],
    breathe: 1,
    build: (b) => {
      b.cap('silver', 1, 0.05, 1.05, 0.5, { scale: [0.5, 0.3, 0.4] })
      b.torus('graphite', 0.2, 0.014, { pos: [0, 0.06, 0], rot: [PI / 2, 0, 0] })
    },
  },
  {
    id: 'pelvis-guard',
    name: 'Pelvis guard',
    layer: 'armor',
    pos: [0, 2.1, 0.17],
    build: (b) => {
      b.shell('silver', 0.44, 0.39, 0.3, 0.035, { scale: [1, 1, 0.74] }, -1.9, 3.8, 0.02)
      b.box('graphite', [0.4, 0.012, 0.02], { pos: [0, 0.03, 0.31] }, 0.003)
    },
  },
  ...SIDES.flatMap(({ s, k }): PartSpec[] => [
    {
      id: `shoulder-pad-${k}`,
      name: 'Shoulder armour',
      layer: 'armor',
      pos: [s * 0.9, 3.43, 0],
      rot: [0, 0, s * 0.3],
      build: (b) => {
        b.cap('silver', 1, 0.07, 0, 1.58, { scale: [0.27, 0.25, 0.27] })
        b.torus('graphite', 0.265, 0.02, { pos: [0, 0.0, 0], rot: [PI / 2, 0, 0] })
        b.cap('silver', 1, 0.05, 1.5, 0.55, { pos: [0, -0.02, 0], scale: [0.235, 0.22, 0.235] })
      },
    },
    {
      id: `upper-arm-armor-${k}`,
      name: 'Arm armour',
      layer: 'armor',
      pos: [s * 0.93, 3.01, 0],
      rot: [0, 0, s * 0.128],
      build: (b) => {
        b.shell('silver', 0.168, 0.145, 0.6, 0.032, { pos: [0, 0.02, 0] }, s * (PI / 2) - 1.5, 3.0, 0.012)
        b.torus('graphite', 0.15, 0.012, { pos: [0, -0.2, 0], rot: [PI / 2, 0, 0] })
      },
    },
    {
      id: `elbow-cap-${k}`,
      name: 'Elbow guard',
      layer: 'armor',
      pos: [s * 0.98, 2.62, -0.05],
      build: (b) => {
        b.cap('silver', 1, 0.045, 0, 1.4, { scale: [0.12, 0.12, 0.12], rot: [-PI / 2 - 0.2, 0, 0] })
      },
    },
    {
      id: `forearm-armor-${k}`,
      name: 'Forearm armour',
      layer: 'armor',
      pos: [s * 1.01, 2.24, 0],
      rot: [0, 0, s * 0.079],
      build: (b) => {
        b.shell('silver', 0.148, 0.098, 0.6, 0.028, { pos: [0, 0.03, 0] }, s * (PI / 2) - 1.5, 3.0, 0.016)
        b.torus('graphite', 0.1, 0.012, { pos: [0, -0.24, 0], rot: [PI / 2, 0, 0] })
      },
    },
    {
      id: `thigh-armor-${k}`,
      name: 'Thigh armour',
      layer: 'armor',
      pos: [s * 0.31, 1.58, 0],
      rot: [0, 0, s * 0.02],
      build: (b) => {
        b.shell('silver', 0.19, 0.145, 0.74, 0.035, { pos: [0, 0.0, 0] }, -1.2, 2.4, 0.02)
        b.torus('graphite', 0.165, 0.013, { pos: [0, 0.18, 0], rot: [PI / 2, 0, 0] })
      },
    },
    {
      id: `knee-cap-${k}`,
      name: 'Knee guard',
      layer: 'armor',
      pos: [s * 0.32, 1.1, 0.09],
      build: (b) => {
        b.cap('silver', 1, 0.05, 0.2, 1.7, { scale: [0.17, 0.2, 0.17], rot: [PI / 2, 0, 0] }, -1.2, 2.4)
      },
    },
    {
      id: `shin-armor-${k}`,
      name: 'Shin armour',
      layer: 'armor',
      pos: [s * 0.315, 0.74, 0.01],
      build: (b) => {
        b.shell('silver', 0.138, 0.085, 0.6, 0.03, { pos: [0, 0.04, 0] }, -1.3, 2.6, 0.026)
        b.shell('silver', 0.125, 0.086, 0.4, 0.026, { pos: [0, -0.1, -0.005] }, PI - 1.0, 2.0, 0.026)
      },
    },
    {
      id: `foot-armor-${k}`,
      name: 'Foot armour',
      layer: 'armor',
      pos: [s * 0.31, 0.13, 0.15],
      build: (b) => {
        b.box('silver', [0.21, 0.07, 0.34], { pos: [0, 0.06, 0.07] }, 0.03)
        b.box('silver', [0.18, 0.1, 0.12], { pos: [0, 0.07, -0.15] }, 0.04)
      },
    },
    {
      id: `ear-${k}`,
      name: 'Ear module',
      layer: 'armor',
      pos: [s * 0.255, 4.05, 0],
      head: true,
      build: (b) => {
        b.cyl('silver', 0.095, 0.095, 0.055, { rot: [0, 0, PI / 2] })
        b.cyl('graphite', 0.058, 0.058, 0.07, { rot: [0, 0, PI / 2] })
        b.torus('chrome', 0.095, 0.01, { pos: [s * 0.028, 0, 0], rot: [0, PI / 2, 0] })
      },
    },
  ]),
  {
    id: 'head-shell',
    name: 'Cranial shell',
    layer: 'armor',
    head: true,
    pos: [0, 4.05, 0],
    build: (b) => {
      b.cap('silver', 1, 0.05, 0, 1.95, { pos: [0, 0.02, -0.01], scale: [0.265, 0.28, 0.285] }, PI - 1.2, 2.4)
      b.cap('silver', 1, 0.04, 0, 0.9, { pos: [0, 0.04, 0.0], scale: [0.25, 0.26, 0.27] }, -1.2, 2.4)
      b.box('graphite', [0.012, 0.012, 0.3], { pos: [0, 0.285, -0.02] }, 0.003)
    },
  },
  {
    id: 'face-plate',
    name: 'Face plate',
    layer: 'armor',
    head: true,
    pos: [0, 4.05, 0],
    build: (b) => {
      b.plate(
        'silver',
        [[-0.185, 0.14], [-0.13, 0.205], [0.13, 0.205], [0.185, 0.14], [0.16, -0.1], [0.1, -0.2], [-0.1, -0.2], [-0.16, -0.1]],
        0.03,
        0.014,
        { pos: [0, 0.0, 0.232] },
      )
    },
  },
]

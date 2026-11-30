/** STAGE 5 — the last small details: visor glass, eye light and the thin status strips. */
import { SIDES, type PartSpec } from './types'

const PI = Math.PI

export const details: PartSpec[] = [
  {
    id: 'visor',
    name: 'Visor & sensors',
    layer: 'detail',
    head: true,
    pos: [0, 4.05, 0],
    build: (b) => {
      b.box('glass', [0.315, 0.088, 0.04], { pos: [0, 0.055, 0.252] }, 0.035)
      for (const s of [-1, 1]) b.box('eye', [0.082, 0.017, 0.012], { pos: [s * 0.072, 0.055, 0.274] }, 0.006)
      b.box('glass', [0.1, 0.03, 0.03], { pos: [0, -0.08, 0.252] }, 0.012)
      b.sphere('chrome', 0.012, { pos: [0, -0.15, 0.255] })
    },
  },
  {
    id: 'chest-strip',
    name: 'Status strip',
    layer: 'detail',
    breathe: 1,
    pos: [0, 3.2, 0.395],
    build: (b) => {
      b.box('eye', [0.1, 0.012, 0.01], { pos: [0, 0.17, 0] }, 0.004)
      b.box('eye', [0.022, 0.022, 0.01], { pos: [0, 0.0, 0.0] }, 0.008)
    },
  },
  ...SIDES.flatMap(({ s, k }): PartSpec[] => [
    {
      id: `shoulder-light-${k}`,
      name: 'Shoulder light',
      layer: 'detail',
      optional: true,
      pos: [s * 0.9, 3.43, 0],
      rot: [0, 0, s * 0.3],
      build: (b) => {
        b.torus('eye', 0.268, 0.007, { pos: [0, -0.01, 0], rot: [PI / 2, 0, 0] }, PI * 0.5, 0)
      },
    },
    {
      id: `knee-light-${k}`,
      name: 'Knee light',
      layer: 'detail',
      optional: true,
      pos: [s * 0.32, 1.1, 0.2],
      build: (b) => {
        b.box('eye', [0.05, 0.012, 0.01], { pos: [0, 0.0, 0] }, 0.004)
      },
    },
  ]),
]

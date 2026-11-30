import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { clamp, easeInOutCubic, seeded } from '../lib/math'
import { portraitFocus, scene, stepScene } from '../lib/sceneState'

/**
 * No-WebGL fallback: a 2D technical-drawing of the same robot that assembles from the same
 * scroll timeline (it reuses `stepScene`, so scroll down builds it and scroll up takes it apart).
 */

type Shape =
  | { k: 'rect'; x: number; y: number; w: number; h: number; r?: number; rot?: number }
  | { k: 'circle'; x: number; y: number; r: number }

interface BPart {
  id: string
  layer: 'inner' | 'body' | 'armor'
  shapes: Shape[]
}

const SX = 150 // px per robot unit
const px = (X: number) => X * SX
const py = (Y: number) => 690 - Y * SX

const rect = (cx: number, cy: number, w: number, h: number, r = 0.04, rotDeg = 0): Shape => ({ k: 'rect', x: px(cx), y: py(cy), w: w * SX, h: h * SX, r: r * SX, rot: rotDeg })
const circle = (cx: number, cy: number, r: number): Shape => ({ k: 'circle', x: px(cx), y: py(cy), r: r * SX })

const sides = [1, -1]
const PARTS: BPart[] = [
  { id: 'spine', layer: 'inner', shapes: [rect(0, 2.83, 0.1, 1.3, 0.03)] },
  { id: 'core', layer: 'inner', shapes: [circle(0, 3.2, 0.1)] },
  { id: 'joints-up', layer: 'inner', shapes: sides.flatMap((s) => [circle(s * 0.86, 3.4, 0.17), circle(s * 0.98, 2.62, 0.1), circle(s * 1.04, 1.84, 0.075)]) },
  { id: 'joints-low', layer: 'inner', shapes: sides.flatMap((s) => [circle(s * 0.3, 2.02, 0.16), circle(s * 0.32, 1.1, 0.15), circle(s * 0.31, 0.33, 0.1)]) },
  { id: 'torso', layer: 'body', shapes: [rect(0, 3.2, 1.08, 0.6, 0.12), rect(0, 2.57, 0.54, 0.5, 0.05), rect(0, 2.12, 0.8, 0.32, 0.08)] },
  { id: 'head', layer: 'body', shapes: [rect(0, 4.05, 0.44, 0.5, 0.12), rect(0, 3.72, 0.14, 0.22, 0.03)] },
  { id: 'arms', layer: 'body', shapes: sides.flatMap((s) => [rect(s * 0.93, 3.01, 0.24, 0.78, 0.1, s * -7), rect(s * 1.01, 2.24, 0.2, 0.74, 0.08, s * -4.5), rect(s * 1.045, 1.62, 0.17, 0.32, 0.06)]) },
  { id: 'legs', layer: 'body', shapes: sides.flatMap((s) => [rect(s * 0.31, 1.56, 0.3, 0.9, 0.1), rect(s * 0.315, 0.73, 0.22, 0.74, 0.08), rect(s * 0.31, 0.1, 0.22, 0.14, 0.05)]) },
  { id: 'chest-armour', layer: 'armor', shapes: sides.map((s) => rect(s * 0.3, 3.2, 0.56, 0.5, 0.06)) },
  { id: 'shoulder-armour', layer: 'armor', shapes: sides.map((s) => rect(s * 0.9, 3.45, 0.55, 0.3, 0.14, s * 17)) },
  { id: 'limb-armour-up', layer: 'armor', shapes: sides.flatMap((s) => [rect(s * 0.93, 3.01, 0.32, 0.6, 0.08, s * -7), rect(s * 1.01, 2.24, 0.26, 0.6, 0.08, s * -4.5)]) },
  { id: 'limb-armour-low', layer: 'armor', shapes: sides.flatMap((s) => [rect(s * 0.31, 1.58, 0.37, 0.74, 0.1), rect(s * 0.32, 1.1, 0.3, 0.3, 0.12), rect(s * 0.315, 0.74, 0.27, 0.6, 0.08)]) },
  { id: 'face', layer: 'armor', shapes: [rect(0, 4.06, 0.36, 0.38, 0.08), rect(0, 4.1, 0.3, 0.07, 0.03)] },
]

const WINDOW = { inner: [0.05, 0.36], body: [0.31, 0.66], armor: [0.6, 0.93] } as const

export function BlueprintStage() {
  const svgWrap = useRef<HTMLDivElement>(null)
  const groups = useRef<(SVGGElement | null)[]>([])

  const explode = useMemo(
    () =>
      PARTS.map((p) => {
        const r = seeded(p.id)
        const mag = p.layer === 'inner' ? 90 : p.layer === 'body' ? 170 : 240
        const ang = r() * Math.PI * 2
        return { dx: Math.cos(ang) * mag * 1.3, dy: Math.sin(ang) * mag * 0.8, rot: (r() - 0.5) * 24 }
      }),
    [],
  )

  useEffect(() => {
    const tick = (_t: number, deltaMs: number) => {
      stepScene(deltaMs / 1000, window.innerWidth / window.innerHeight)
      const byLayer = new Map<string, number[]>()
      PARTS.forEach((p, i) => byLayer.set(p.layer, [...(byLayer.get(p.layer) ?? []), i]))

      PARTS.forEach((p, i) => {
        const g = groups.current[i]
        if (!g) return
        const list = byLayer.get(p.layer)!
        const [from, to] = WINDOW[p.layer]
        const span = to - from
        const dur = span * 0.55
        const start = from + (list.length > 1 ? (span - dur) * (list.indexOf(i) / (list.length - 1)) : 0)
        const t = easeInOutCubic(clamp((scene.build - start) / dur))
        const f = 1 - t
        const bob = Math.sin(scene.time * 0.8 + i) * 6 * f
        g.setAttribute('transform', `translate(${(explode[i].dx * f).toFixed(1)} ${(explode[i].dy * f + bob).toFixed(1)}) rotate(${(explode[i].rot * f).toFixed(2)} 0 400)`)
        g.style.opacity = String(0.25 + 0.75 * (t > 0.02 || scene.build < 0.001 ? 1 : 0.6))
      })

      if (svgWrap.current) {
        const s = scene.sample
        const vw = window.innerWidth
        const vh = window.innerHeight
        const wide = vw / vh >= 1.2
        const dist = Math.hypot(s.pos[0], s.pos[2] - s.target[2])
        let zoom = clamp(10.5 / dist, 0.62, 1.25)
        let ox = s.ox * 100
        let oy = 0
        if (!wide) {
          // portrait: centre the drawing, fit it to the width, and lift it above the copy
          const pf = portraitFocus(scene.T)
          const heightPx = Math.min(vh * 0.78, 860)
          const fit = Math.min(1, (vw * 0.92) / ((heightPx * 600) / 720))
          zoom = Math.max(0.4, (zoom * fit) / pf.zoom)
          ox = 0
          oy = -(pf.oy - 0.07) * 100 - 5
        }
        svgWrap.current.style.transform = `translate(-50%, -50%) translate(${ox.toFixed(1)}vw, ${oy.toFixed(1)}vh) scale(${zoom.toFixed(3)})`
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [explode])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div ref={svgWrap} className="absolute left-1/2 top-1/2 h-[min(78svh,860px)] w-[min(65svh,716px)] will-change-transform">
        <svg viewBox="-300 0 600 720" className="h-full w-auto overflow-visible" fill="none" strokeLinejoin="round">
          <ellipse cx="0" cy="700" rx="230" ry="22" stroke="#8fdcff" strokeOpacity="0.2" />
          {PARTS.map((p, i) => {
            const style =
              p.layer === 'inner'
                ? { stroke: '#8fdcff', strokeOpacity: 0.75, fill: 'none', strokeWidth: 1.2 }
                : p.layer === 'body'
                  ? { stroke: '#8d95a4', strokeOpacity: 0.9, fill: '#10131a', strokeWidth: 1.2 }
                  : { stroke: '#e9ecf1', strokeOpacity: 0.9, fill: 'rgba(233,236,241,0.08)', strokeWidth: 1.4 }
            return (
              <g key={p.id} ref={(el) => void (groups.current[i] = el)} {...style}>
                {p.shapes.map((sh, j) =>
                  sh.k === 'rect' ? (
                    <rect key={j} x={sh.x - sh.w / 2} y={sh.y - sh.h / 2} width={sh.w} height={sh.h} rx={sh.r} transform={sh.rot ? `rotate(${sh.rot} ${sh.x} ${sh.y})` : undefined} />
                  ) : (
                    <circle key={j} cx={sh.x} cy={sh.y} r={sh.r} />
                  ),
                )}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

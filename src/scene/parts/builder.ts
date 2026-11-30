/**
 * PartBuilder — compose one robot part from many primitives, then merge them
 * per-material into a handful of BufferGeometries. A part with 30 primitives
 * therefore costs 2–3 draw calls instead of 30.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  LatheGeometry,
  Matrix4,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import type { V3 } from '../../lib/timeline'

export type MatKey = 'silver' | 'graphite' | 'black' | 'chrome' | 'glass' | 'eye' | 'core'

export interface Xf {
  pos?: V3
  rot?: V3
  scale?: V3 | number
}

export interface BuiltMesh {
  mat: MatKey
  geometry: BufferGeometry
}

const _m = new Matrix4()
const _q = new Quaternion()
const _e = new Euler()
const _p = new Vector3()
const _s = new Vector3()
const _v1 = new Vector3()
const _up = new Vector3(0, 1, 0)
const _q2 = new Quaternion()
const _e2 = new Euler()

export class PartBuilder {
  private buckets = new Map<MatKey, BufferGeometry[]>()

  /** radial segment count for round primitives (lower on weak devices) */
  constructor(private seg = 24) {}

  private add(mat: MatKey, source: BufferGeometry, xf: Xf = {}, creased = false) {
    let g = source.index ? source.toNonIndexed() : source
    if (g !== source) source.dispose()
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
    }
    g.clearGroups()
    if (creased) g = toCreasedNormals(g, 0.7)

    const s = xf.scale === undefined ? [1, 1, 1] : typeof xf.scale === 'number' ? [xf.scale, xf.scale, xf.scale] : xf.scale
    _p.set(...(xf.pos ?? [0, 0, 0]))
    _q.setFromEuler(_e.set(...(xf.rot ?? [0, 0, 0])))
    _s.set(s[0], s[1], s[2])
    _m.compose(_p, _q, _s)
    g.applyMatrix4(_m)

    const list = this.buckets.get(mat) ?? []
    list.push(g)
    this.buckets.set(mat, list)
  }

  box(mat: MatKey, size: V3, xf: Xf = {}, radius = 0.02) {
    const r = Math.min(radius, Math.min(size[0], size[1], size[2]) / 2 - 1e-4)
    const g = r > 0.004 ? new RoundedBoxGeometry(size[0], size[1], size[2], 3, r) : new BoxGeometry(size[0], size[1], size[2])
    this.add(mat, g, xf)
    return this
  }

  cyl(mat: MatKey, rTop: number, rBot: number, h: number, xf: Xf = {}, seg = this.seg) {
    this.add(mat, new CylinderGeometry(rTop, rBot, h, seg, 1), xf)
    return this
  }

  sphere(
    mat: MatKey,
    r: number,
    xf: Xf = {},
    o: { phiStart?: number; phiLen?: number; thetaStart?: number; thetaLen?: number } = {},
  ) {
    this.add(
      mat,
      new SphereGeometry(r, this.seg, Math.max(8, Math.round(this.seg * 0.6)), o.phiStart ?? 0, o.phiLen ?? Math.PI * 2, o.thetaStart ?? 0, o.thetaLen ?? Math.PI),
      xf,
    )
    return this
  }

  /** `center` is the angle (in the ring's own XY plane) the open arc is centred on. */
  torus(mat: MatKey, R: number, tube: number, xf: Xf = {}, arc = Math.PI * 2, center = 0) {
    const g = new TorusGeometry(R, tube, 10, Math.max(12, this.seg), arc)
    if (arc < Math.PI * 2 - 0.01) g.rotateZ(center - arc / 2)
    this.add(mat, g, xf)
    return this
  }

  /** A rod/piston between two points. */
  between(mat: MatKey, a: V3, b: V3, rA: number, rB = rA, seg = Math.max(8, Math.round(this.seg * 0.5))) {
    const dir = _v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const len = dir.length()
    if (len < 1e-5) return this
    dir.normalize()
    _q2.setFromUnitVectors(_up, dir)
    _e2.setFromQuaternion(_q2)
    this.add(
      mat,
      new CylinderGeometry(rB, rA, len, seg, 1),
      { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [_e2.x, _e2.y, _e2.z] },
    )
    return this
  }

  /**
   * A thick spherical cap (armour dome / plate) revolved around Y.
   * thetaStart/Len: polar angle range (0 = top pole). phi: 0 = front (+z), +π/2 = +x side.
   */
  cap(
    mat: MatKey,
    R: number,
    thickness: number,
    thetaStart: number,
    thetaLen: number,
    xf: Xf = {},
    phiStart = 0,
    phiLen = Math.PI * 2,
  ) {
    const n = 10
    const outer: [number, number][] = []
    for (let i = 0; i <= n; i++) {
      const th = thetaStart + (thetaLen * i) / n
      outer.push([Math.max(0.0001, R * Math.sin(th)), R * Math.cos(th)])
    }
    const inner = outer
      .map((_, i) => {
        const th = thetaStart + (thetaLen * i) / n
        return [Math.max(0.0001, (R - thickness) * Math.sin(th)), (R - thickness) * Math.cos(th)] as [number, number]
      })
      .reverse()
    return this.lathe(mat, [...outer, ...inner, outer[0]], xf, phiStart, phiLen)
  }

  /** Revolve a [radius, y] profile around the Y axis (limbs, armour shells, ribbed joints). */
  lathe(mat: MatKey, profile: [number, number][], xf: Xf = {}, phiStart = 0, phiLen = Math.PI * 2) {
    const pts = profile.map(([r, y]) => new Vector2(r, y))
    this.add(mat, new LatheGeometry(pts, this.seg, phiStart, phiLen), xf, phiLen < Math.PI * 2 - 0.01)
    return this
  }

  /** A smoothly tapered limb segment, centred on the origin, `h` tall. Optional mid-bulge. */
  limb(mat: MatKey, rTop: number, rBot: number, h: number, xf: Xf = {}, bulge = 0) {
    const n = 8
    const pts: [number, number][] = [[0.0001, -h / 2]]
    for (let i = 0; i <= n; i++) {
      const t = i / n
      pts.push([rBot + (rTop - rBot) * t + bulge * Math.sin(Math.PI * t), -h / 2 + h * t])
    }
    pts.push([0.0001, h / 2])
    return this.lathe(mat, pts, xf)
  }

  /**
   * A curved armour panel: a thick, open-sided shell revolved around Y.
   * `phiStart/phiLen` choose which part of the circle exists (the open side faces the body).
   */
  shell(
    mat: MatKey,
    rTop: number,
    rBot: number,
    h: number,
    thickness: number,
    xf: Xf = {},
    phiStart = 0,
    phiLen = Math.PI,
    bulge = 0,
  ) {
    const n = 8
    const outer: [number, number][] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      outer.push([rBot + (rTop - rBot) * t + bulge * Math.sin(Math.PI * t), -h / 2 + h * t])
    }
    const inner = outer.map(([r, y]) => [Math.max(0.001, r - thickness), y] as [number, number]).reverse()
    return this.lathe(mat, [...outer, ...inner, outer[0]], xf, phiStart, phiLen)
  }

  /** Bevelled flat-ish plate from a 2D outline (units in x/y, thickness along z). */
  plate(mat: MatKey, outline: [number, number][], depth: number, bevel: number, xf: Xf = {}) {
    const shape = new Shape()
    outline.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)))
    shape.closePath()
    const g = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 8,
    })
    g.translate(0, 0, -depth / 2)
    this.add(mat, g, xf, true)
    return this
  }

  build(): BuiltMesh[] {
    const out: BuiltMesh[] = []
    for (const [mat, list] of this.buckets) {
      const merged = mergeGeometries(list, false)
      list.forEach((g) => g.dispose())
      if (merged) {
        merged.computeBoundingSphere()
        out.push({ mat, geometry: merged })
      }
    }
    this.buckets.clear()
    return out
  }
}

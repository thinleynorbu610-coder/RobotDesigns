import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferGeometry, CanvasTexture, Float32BufferAttribute, Points } from 'three'
import { scene } from '../lib/sceneState'
import { seeded } from '../lib/math'

function softDot() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new CanvasTexture(c)
}

/** Sparse environmental dust — it gives depth and scale without any heavy post-processing. */
export function Particles({ count }: { count: number }) {
  const ref = useRef<Points>(null)
  const map = useMemo(() => softDot(), [])
  const geometry = useMemo(() => {
    const rand = seeded('dust')
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 30
      pos[i * 3 + 1] = rand() * 14 - 1.5
      pos[i * 3 + 2] = (rand() - 0.5) * 30
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    return g
  }, [count])

  useEffect(
    () => () => {
      geometry.dispose()
      map.dispose()
    },
    [geometry, map],
  )

  useFrame((_, dt) => {
    const p = ref.current
    if (!p) return
    p.rotation.y += Math.min(dt, 0.1) * 0.012
    p.position.y = Math.sin(scene.time * 0.08) * 0.25 - scene.T * 0.12
  }, -5)

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={map}
        size={0.055}
        sizeAttenuation
        color="#b9c8dc"
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

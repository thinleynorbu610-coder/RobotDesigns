import { useEffect, useMemo } from 'react'
import { CanvasTexture, DoubleSide } from 'three'

function poolOfLight() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(150,170,200,0.30)')
  g.addColorStop(0.45, 'rgba(110,130,160,0.10)')
  g.addColorStop(1, 'rgba(80,100,130,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new CanvasTexture(c)
}

/** A quiet floor: a soft pool of light and one hairline ring that anchors the robot in space. */
export function Stage() {
  const map = useMemo(() => poolOfLight(), [])
  useEffect(() => () => map.dispose(), [map])
  return (
    <group position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <planeGeometry args={[18, 18]} />
        <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <ringGeometry args={[2.34, 2.36, 128]} />
        <meshBasicMaterial color="#8fdcff" transparent opacity={0.2} depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <ringGeometry args={[3.4, 3.41, 128]} />
        <meshBasicMaterial color="#8fdcff" transparent opacity={0.07} depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  )
}

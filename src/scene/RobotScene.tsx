import { useCallback, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { ACESFilmicToneMapping } from 'three'
import { Robot } from './Robot'
import { CameraRig } from './CameraRig'
import { Particles } from './Particles'
import { Stage } from './Stage'
import { TIER_SETTINGS, type Tier } from '../lib/quality'
import { loadState } from '../lib/loadState'
import { lerp } from '../lib/math'

/** Fires once the first frames have actually been rendered (shaders compiled, geometry uploaded). */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current++
    if (frames.current === 3) onReady()
  })
  return null
}

/**
 * A procedural studio: no HDR file is downloaded. Softboxes are light-emitting rectangles that
 * are baked once into the reflection map, which is what makes the metal read as metal.
 */
function Studio({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <color attach="background" args={['#05060a']} />
      <Lightformer form="rect" intensity={3.4} position={[-6, 5, 4]} rotation-y={Math.PI / 3} scale={[8, 5, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={2.6} position={[7, 3, -4]} rotation-y={-Math.PI / 2.4} scale={[6, 9, 1]} color="#a9e2ff" />
      <Lightformer form="rect" intensity={1.8} position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={1.2} position={[0, 2, 9]} scale={[10, 2.4, 1]} color="#dfe6f2" />
      <Lightformer form="rect" intensity={1.6} position={[0, 3, -9]} scale={[12, 1.2, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={2.4} position={[-8, 1.5, -3]} scale={[5, 6, 1]} color="#cfeaff" />
      <Lightformer form="rect" intensity={1.7} position={[8, 1, 5]} scale={[5, 6, 1]} color="#ffffff" />
      <Lightformer form="ring" intensity={1.4} position={[5, 6, 6]} rotation-y={-Math.PI / 5} scale={3} color="#ffffff" />
    </Environment>
  )
}

export interface RobotSceneProps {
  tier: Tier
  onReady: () => void
}

export default function RobotScene({ tier, onReady }: RobotSceneProps) {
  const cfg = TIER_SETTINGS[tier]
  const [dpr, setDpr] = useState<number>(cfg.dpr[1])

  const handleBuilt = useCallback(() => loadState.set(70), [])
  const handleReady = useCallback(() => {
    loadState.set(100)
    onReady()
  }, [onReady])

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 32, near: 0.1, far: 90, position: [0, 2, 12] }}
      gl={{ antialias: tier !== 'low', alpha: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        gl.setClearColor(0x000000, 0)
        loadState.set(40)
      }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <PerformanceMonitor flipflops={3} onChange={({ factor }) => setDpr(lerp(cfg.dpr[0], cfg.dpr[1], factor))} />

      <ambientLight intensity={0.12} />
      <directionalLight position={[4, 8, 6]} intensity={0.9} />
      <directionalLight position={[-7, 3, -5]} intensity={1.5} color="#9fdcff" />
      <Studio resolution={cfg.envRes} />

      <Stage />
      <Robot tier={tier} onBuilt={handleBuilt} />
      {cfg.contactShadows && (
        <ContactShadows position={[0, 0.001, 0]} opacity={0.65} scale={20} blur={2.8} far={9} resolution={cfg.shadowRes} color="#000000" />
      )}
      <Particles count={cfg.particles} />
      <CameraRig />
      <ReadySignal onReady={handleReady} />
    </Canvas>
  )
}

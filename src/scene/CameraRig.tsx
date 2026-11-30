import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from 'three'
import { framingScale, portraitFocus, scene, stepScene } from '../lib/sceneState'

/**
 * Runs first every frame: advances the smoothed scene state from the scroll position,
 * then places the camera (position, target, lens and screen-space offset).
 */
export function CameraRig() {
  const { camera, size } = useThree()

  useFrame((_, dt) => {
    const cam = camera as PerspectiveCamera
    const aspect = size.width / size.height
    stepScene(dt, aspect)

    const s = scene.sample
    const wide = aspect >= 1.2
    const pf = wide ? { zoom: 1, oy: 0 } : portraitFocus(scene.T)
    const frame = framingScale(aspect) * pf.zoom
    const dolly = 1 + 0.4 * (1 - scene.intro) // opening push-in while the robot first assembles
    const [tx, ty, tz] = s.target
    cam.position.set(
      tx + (s.pos[0] - tx) * frame * dolly,
      ty + (s.pos[1] - ty) * (1 + (frame - 1) * 0.6) * dolly,
      tz + (s.pos[2] - tz) * frame * dolly,
    )
    cam.lookAt(tx, ty, tz)
    cam.fov = s.fov

    // Shift the robot inside the frame without moving the world (room for the copy).
    const ox = wide ? s.ox : 0
    const oy = wide ? s.oy : pf.oy
    cam.setViewOffset(size.width, size.height, -ox * size.width, oy * size.height, size.width, size.height)
    cam.updateProjectionMatrix()
  }, -20)

  return null
}

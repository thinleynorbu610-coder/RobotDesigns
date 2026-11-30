import {
  Color,
  DoubleSide,
  Material,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
} from 'three'
import type { MatKey } from './builder'

export type Materials = Record<MatKey, Material> & {
  eye: MeshBasicMaterial
  core: MeshBasicMaterial
}

/**
 * Palette: brushed silver armour over dark graphite hardware, black rubber and polished chrome.
 * One restrained accent — cool ice-blue — used only for the eyes and the core.
 */
export function createMaterials(physical: boolean): Materials {
  const armour = {
    color: new Color('#c9ced7'),
    metalness: 1,
    roughness: 0.27,
    envMapIntensity: 1.15,
    side: DoubleSide,
  }

  const silver = physical
    ? new MeshPhysicalMaterial({ ...armour, clearcoat: 0.4, clearcoatRoughness: 0.22 })
    : new MeshStandardMaterial(armour)

  const graphite = new MeshStandardMaterial({
    color: new Color('#454b57'),
    metalness: 0.9,
    roughness: 0.36,
    envMapIntensity: 1.25,
    side: DoubleSide,
  })

  const black = new MeshStandardMaterial({
    color: new Color('#1b1e25'),
    metalness: 0.4,
    roughness: 0.62,
    envMapIntensity: 0.9,
  })

  const chrome = new MeshStandardMaterial({
    color: new Color('#f1f4f9'),
    metalness: 1,
    roughness: 0.1,
    envMapIntensity: 1.3,
  })

  const glass = physical
    ? new MeshPhysicalMaterial({ color: '#06080c', metalness: 0.7, roughness: 0.06, envMapIntensity: 1.8, clearcoat: 1, clearcoatRoughness: 0.05 })
    : new MeshStandardMaterial({ color: '#06080c', metalness: 0.8, roughness: 0.08, envMapIntensity: 1.8 })

  const eye = new MeshBasicMaterial({ color: new Color('#bfeeff'), toneMapped: false })
  const core = new MeshBasicMaterial({ color: new Color('#9fe3ff'), toneMapped: false })

  return { silver, graphite, black, chrome, glass, eye, core }
}

/** Dim/bright colours the Robot interpolates between when the systems come online. */
export const EYE_OFF = new Color('#0b1218')
export const EYE_ON = new Color('#c8f1ff')
export const CORE_OFF = new Color('#0d1820')
export const CORE_ON = new Color('#8fdcff')

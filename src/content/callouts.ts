import type { V3 } from '../lib/timeline'

export interface CalloutDef {
  id: string
  /** id of the robot part the leader line is attached to */
  partId: string
  /** attachment point in that part's local space */
  anchor: V3
  title: string
  text: string
  side: 'left' | 'right'
  /** timeline position (T) at which the label appears during the Anatomy section */
  at: number
}

export const CALLOUTS: CalloutDef[] = [
  { id: 'head', partId: 'head', anchor: [0.12, 0.08, 0.2], title: 'Cranial sensor array', text: 'Stereo depth, thermal and LiDAR fused into one continuous view of the world.', side: 'right', at: 1.5 },
  { id: 'shoulder', partId: 'shoulder-joint-L', anchor: [0.12, 0.1, 0], title: 'Torque-dense actuators', text: 'Quasi-direct-drive joints: strong, quiet and gentle on contact.', side: 'right', at: 1.58 },
  { id: 'core', partId: 'core', anchor: [-0.1, 0.06, 0.06], title: 'Solid-state power core', text: 'A hot-swappable pack sized for a full shift of continuous work.', side: 'left', at: 1.66 },
  { id: 'spine', partId: 'spine', anchor: [-0.12, 0.2, 0], title: 'Articulated spine', text: 'Seven flexible segments let the torso twist and lean like a person.', side: 'left', at: 1.74 },
  { id: 'hand', partId: 'fingers-L', anchor: [0.06, -0.1, 0.05], title: 'Dexterous hands', text: 'Tendon-driven fingers with fingertip force sensing.', side: 'right', at: 1.82 },
  { id: 'knee', partId: 'knee-joint-R', anchor: [-0.16, 0.02, 0.05], title: 'Linear knee actuators', text: 'Roller-screw drives soak up impact on every step.', side: 'left', at: 1.9 },
  { id: 'foot', partId: 'foot-L', anchor: [0.08, 0.0, 0.2], title: 'Force-sensing feet', text: 'Load cells in each foot read the ground a thousand times a second.', side: 'right', at: 1.96 },
]

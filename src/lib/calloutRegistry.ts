/** DOM nodes of one callout, registered by <CalloutLayer>; the 3D scene positions them every frame (no React re-renders). */
export interface CalloutNodes {
  root: HTMLElement // sits at the part's projected anchor
  line: HTMLElement // leader line, rotated/sized from the anchor to the label
  label: HTMLElement // text block, parked in a left or right column
}
export const calloutEls = new Map<string, CalloutNodes>()

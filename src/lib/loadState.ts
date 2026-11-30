/** Tiny pub/sub that feeds the loading screen (kept outside React so the 3D chunk can report into it). */
type Listener = (p: number) => void

let progress = 0
const listeners = new Set<Listener>()

export const loadState = {
  get progress() {
    return progress
  },
  set(p: number) {
    progress = Math.max(progress, Math.min(100, p)) // never goes backwards
    listeners.forEach((l) => l(progress))
  },
  subscribe(l: Listener) {
    listeners.add(l)
    l(progress)
    return () => {
      listeners.delete(l)
    }
  },
}

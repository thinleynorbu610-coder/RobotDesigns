import { Component, type ReactNode } from 'react'

/** If anything in the 3D tree throws (or the GPU context can't be created), fall back gracefully. */
export class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('[3D] scene failed, switching to the 2D fallback:', error)
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

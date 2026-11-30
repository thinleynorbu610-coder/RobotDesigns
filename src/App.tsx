import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { detectTier, hasWebGL } from './lib/quality'
import { initSmoothScroll, lockScroll } from './lib/smoothScroll'
import { initSectionTriggers } from './lib/scrollStore'
import { startIntro } from './lib/sceneState'
import { loadState } from './lib/loadState'
import { Nav } from './components/Nav'
import { ScrollProgress } from './components/ScrollProgress'
import { Loader } from './components/Loader'
import { BlueprintStage } from './components/BlueprintStage'
import { SceneBoundary } from './components/SceneBoundary'
import { ReadyContext } from './components/ui/hooks'
import { Hero } from './components/sections/Hero'
import { Anatomy, CalloutLayer } from './components/sections/Anatomy'
import { Assembly } from './components/sections/Assembly'
import { Intelligence } from './components/sections/Intelligence'
import { Engineering } from './components/sections/Engineering'
import { Final } from './components/sections/Final'
import { Contact } from './components/sections/Contact'
import { Footer } from './components/Footer'

// The whole 3D stack (three, R3F, drei, the robot) is a separate chunk, loaded lazily.
const RobotScene = lazy(() => import('./scene/RobotScene'))

export default function App() {
  const [webgl] = useState(hasWebGL)
  const [tier] = useState(detectTier)
  const [sceneFailed, setSceneFailed] = useState(false)
  const use3D = webgl && !sceneFailed

  const [sceneReady, setSceneReady] = useState(!use3D)
  const [loaderGone, setLoaderGone] = useState(!use3D)

  // smooth scroll + one ScrollTrigger per section (these drive everything)
  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const stopSmooth = initSmoothScroll()
    const stopTriggers = initSectionTriggers()
    return () => {
      stopTriggers()
      stopSmooth()
    }
  }, [])

  // hold the page still while the loading screen is up
  useEffect(() => {
    if (loaderGone) return
    lockScroll(true)
    return () => lockScroll(false)
  }, [loaderGone])

  const onReady = useCallback(() => setSceneReady(true), [])
  const onSceneError = useCallback(() => {
    setSceneFailed(true)
    setSceneReady(true)
    setLoaderGone(true)
  }, [])

  // dismiss the loader shortly after the first frames render (with a safety timeout)
  useEffect(() => {
    if (!use3D) return
    const t = window.setTimeout(() => setSceneReady(true), 15000)
    return () => window.clearTimeout(t)
  }, [use3D])

  useEffect(() => {
    if (!sceneReady || loaderGone) return
    const t = window.setTimeout(() => setLoaderGone(true), 700)
    return () => window.clearTimeout(t)
  }, [sceneReady, loaderGone])

  // the opening assembly plays as the loader fades out
  useEffect(() => {
    if (!loaderGone) return
    startIntro()
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [loaderGone])

  useEffect(() => {
    if (!use3D) loadState.set(100)
  }, [use3D])

  return (
    <MotionConfig reducedMotion="user">
      <ReadyContext.Provider value={loaderGone}>
        {use3D ? (
          <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
            <SceneBoundary onError={onSceneError}>
              <Suspense fallback={null}>
                <RobotScene tier={tier} onReady={onReady} />
              </Suspense>
            </SceneBoundary>
          </div>
        ) : (
          <BlueprintStage />
        )}
        {use3D && <CalloutLayer />}

        <Nav />
        <ScrollProgress />

        <main className="relative z-10">
          <Hero />
          <Anatomy />
          <Assembly />
          <Intelligence />
          <Engineering />
          <Final />
          <Contact />
          <Footer />
        </main>

        {!use3D && (
          <p className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full border border-line bg-ink/80 px-4 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted backdrop-blur">
            WebGL unavailable — showing the 2D blueprint
          </p>
        )}

        <Loader visible={use3D && !loaderGone} />
      </ReadyContext.Provider>
    </MotionConfig>
  )
}

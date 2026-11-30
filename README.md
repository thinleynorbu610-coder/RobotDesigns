# Designs-01 — scroll-driven 3D robot assembly

A frontend-only, production-style site. A silver-and-graphite humanoid is built from ~76 separate 3D
meshes as you scroll. Scroll down and it assembles; scroll up and it comes apart again, because the
whole scene is a pure function of scroll position.

"Designs" / "Designs-01" is a **placeholder brand**, and every spec on the page is fictional (the page says
so in the Engineering section). Rename it in `src/content/site.ts`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

Node 20+ recommended. Nothing is downloaded at runtime: fonts are self-hosted and the lighting
environment is generated procedurally, so the site works offline once built.

## Stack

Vite 8 · React 19 · TypeScript (strict) · Tailwind v4 · three + @react-three/fiber + drei ·
GSAP ScrollTrigger · Lenis (smooth scroll) · framer-motion (typography/UI motion).
The 3D bundle is lazy-loaded; the page and loader appear first.

## The experience

| Section | Scroll behaviour |
| --- | --- |
| Hero | Complete robot, headline *ENGINEERED FOR THE FUTURE.* A timed intro assembly plays on load. |
| The Anatomy | Robot comes apart into a layered exploded view with 7 labelled callouts. |
| The Assembly | Five stages (components → skeleton → body → exterior → complete), with a stage counter and build rail. |
| Intelligence | Camera moves to head → core → hand while Perceive / Reason / Act highlight. |
| Engineering Details | Camera moves to back module → knee → foot while the spec tabs change. |
| Final | Slow dolly with an auto-spin, closing headline and CTA. |

Narrative choice: the hero shows the *finished* robot (a hero should never be an empty stage), the
Anatomy section then takes it apart, and the Assembly section rebuilds it stage by stage. This
reconciles "separated components start moving as you scroll" with a cinematic first screen.

## How scroll drives the scene

- Every section is tall and holds a `position: sticky` 100svh stage.
- One ScrollTrigger per section writes progress 0..1 into `scrollStore` (`src/lib/scrollStore.ts`).
- Global timeline position `T = Σ section progress`, running 0 → 6.
- `stepScene()` (`src/lib/sceneState.ts`) damps `T`, then samples two keyframe tracks from
  `src/lib/timeline.ts`:
  - `BUILD_KEYS` — how assembled the robot is (0 = exploded, 1 = built)
  - `CAM_KEYS` — camera position, target, fov, screen offset (`ox`) and yaw (Hermite-interpolated)
- `Robot.tsx` maps `build` onto each part with per-layer windows (skeleton → body → armour → details),
  staggered in array order. Parts are real separate meshes — no opacity tricks.

**Tuning:** edit `BUILD_KEYS` / `CAM_KEYS` in `src/lib/timeline.ts` and section heights (`h-[…svh]`)
in `src/components/sections/*`. Section order and `SECTION_IDS` must stay in sync.

Reversibility was checked by scrolling to the same positions going down and then up: build and camera
state matched to within 0.02 units at 1440×900 and 820×1180. Only the idle sway and final auto-spin
(time-based by design) differ.

## Project structure

```
src/
  App.tsx                    wiring: WebGL detection, lazy 3D, loader, fallback
  content/site.ts            ALL page copy + brand
  content/callouts.ts        anatomy callouts (anchor part, text, side, appear-at T)
  lib/timeline.ts            BUILD_KEYS, CAM_KEYS, assembly stages
  lib/sceneState.ts          T damping, intro, portrait framing helpers
  lib/quality.ts             device tiers, WebGL / reduced-motion detection
  lib/scrollStore.ts         ScrollTrigger → progress store
  lib/smoothScroll.ts        Lenis ↔ ScrollTrigger sync
  scene/RobotScene.tsx       Canvas, procedural studio lighting, floor, particles
  scene/Robot.tsx            per-part animation + callout projection/layout
  scene/CameraRig.tsx        camera from the timeline (+ portrait framing)
  scene/parts/*.ts           the procedural robot, one file per layer
  components/                Nav, Loader, ScrollProgress, sections/*, BlueprintStage (fallback)
```

## Quality, performance, fallback

- **Geometry:** each part is built from primitives, normalised, and merged per material, so a part is
  1–3 draw calls (~200 total). Geometry, materials and textures are disposed on unmount.
- **Tiers** (`detectTier()` in `src/lib/quality.ts`): high / medium / low change pixel ratio,
  particle count, contact shadows, physical (clearcoat) materials, curve segments and environment
  resolution. `PerformanceMonitor` lowers DPR at runtime if frames drop.
- **No WebGL / render error:** `hasWebGL()` plus an error boundary switch to `BlueprintStage`, a 2D SVG
  technical drawing that assembles from the same scroll timeline. Tested with WebGL disabled at
  1440×900 and 390×844.
- **Reduced motion:** smooth scrolling and the intro are skipped; framer-motion respects the setting.
- **Responsive:** landscape uses side-by-side layouts; portrait (phones, tablets) pulls the camera back,
  lifts the robot into the upper half and moves copy to the lower half. Callouts become title-only labels
  pinned to the screen edges. A `wide:` Tailwind variant (`aspect-ratio ≥ 6/5`) keeps CSS and camera in step.

## Replacing the procedural robot with a GLB

The seam exists, but **no GLB loader/adapter is implemented** — that is a documented extension point,
not finished code.

What is already in place: every component is a `PartSpec` (`src/scene/parts/types.ts`) with a stable `id`,
an assembled `pos`/`rot`, a `layer`, and flags for breathing and head-follow. Animation, exploded poses,
callouts and the fallback key off the `id`s only.

To swap in a model:

1. **Asset requirements**
   - glTF 2.0 / GLB, Y-up, metres, feet on y = 0, facing +z, roughly 5.3 units tall (scale to match).
   - One mesh node per component, named exactly as the part ids below. Origin/pivot of each mesh at
     its assembled position; no baked parent transforms.
   - Separate meshes for skeleton, body shell, armour plates and detail lights. Materials named
     `silver`, `graphite`, `black`, `chrome`, `glass`, `eye`, `core` to reuse the existing look.
   - Draco/meshopt compression recommended; aim for under ~1M triangles total.
2. Load it with drei's `useGLTF`, then build `PartSpec`s whose `build` copies the named mesh's geometry into
   the `PartBuilder` (or extend `buildRobotParts` in `src/scene/parts/index.ts` to accept ready-made meshes).
3. Keep `LAYER_WINDOW` / `LAYER_SPREAD` and the callout anchors in `content/callouts.ts`, adjusting anchors
   to the new model.

**Part ids** — singles: `spine ribcage core abdomen pelvis chest neck head chest-back chest-lower
chest-strip ab-guard collar back-module pelvis-guard head-shell face-plate visor`.
Per side (`-L` / `-R`): `shoulder-joint elbow-joint wrist-joint hip-joint knee-joint ankle-joint humerus
forearm-rod femur tibia upper-arm forearm palm fingers thigh shin foot chest-plate shoulder-pad
upper-arm-armor elbow-cap forearm-armor thigh-armor knee-cap shin-armor foot-armor ear shoulder-light
knee-light`.

## Known limits

- Performance was verified with software rendering (SwiftShader), which proves correctness and
  scroll behaviour but says nothing about real-GPU frame rates. Test on target devices.
- Smoke-tested in Chromium only.
- Dev builds print a `THREE.Clock` deprecation warning; it comes from react-three-fiber, not this code.
- The copy, brand and specs are placeholders.

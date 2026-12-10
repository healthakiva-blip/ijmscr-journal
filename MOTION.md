# Motion spec — Project Medicine

Credibility first: motion confirms structure and state; it never decorates for its own sake.
Budget: LCP < 2.5 s on slow 4G, CLS < 0.05, no layout shift from any animation, motion JS < 15 kB gzipped,
no animation libraries. Measured on 11 Dec 2026: motion chunk 3.5 kB gz; home LCP 0.97 s (slow 4G, 4x CPU),
CLS 0.003.

## Tokens (client/src/index.css, mirrored in tailwind.config.ts)

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Every transition and keyframe. The only curve. |
| `--dur-fast` | 150ms | Hover/press feedback, colour, icon morphs, exits |
| `--dur-med` | 250ms | Card lift, dialog/menu enter, page cross-fade |
| `--dur-slow` | 400ms | Scroll reveals, connector draw (x3), roadmap wipes |
| `--dur-count` | 800ms | Number counters only |
| `--stagger` | 120ms | Sibling delay; index capped at 5 (600 ms max) |
| `--seam` | 120px | Gradient between differently coloured sections |

Exceptions: the specialty ribbon (constant `linear`, pausable) and loading spinners (`animate-spin`).
Only `transform` and `opacity` animate. Colour may transition on hover. Never: height, width, top/left, margin,
box-shadow, clip-path, filter. Shadows change by fading a pre-drawn `::after` layer.

## Where motion is used

| Element | Hook | Motion | Reduced motion |
| --- | --- | --- | --- |
| Fee/waiver stat cards (home, fees) | `[data-stats]` + `<Count>` | Cards rise 12px, 120 ms stagger; numbers count 800 ms | Final values, no movement |
| Submission pipeline | `[data-draw]`, `.pm-connector`, `.pm-node`, `.pm-step` | SVG line scales 0→1 over 1.2 s; nodes and steps settle in order | Drawn, static |
| Article cards, specialty tiles | `.pm-lift` | 4 px rise, shadow layer fades in (250 ms) | No rise |
| Machine-access endpoints | `<CopyEndpoint>` / `.pm-copy` | Copy icon morphs to tick; "copied" announced politely | Instant swap |
| Indexing roadmap statuses | `[data-wipe]`, `.pm-wipe` | Left-to-right wipe (cover scales away), 120 ms stagger | Shown |
| Other below-fold blocks | `[data-reveal]` | Opacity + 12 px rise on entering view | Shown |
| Page change | View Transitions | 250 ms cross-fade | None |
| Specialty ribbon | `.pm-ribbon-wrap` | 90 s linear loop; pauses on hover, focus and Pause button | Static, button hidden |
| Section boundaries | `<Seam>` | Static 120 px gradient with smoothstep stops mixed in OKLab (no hard edge, no muddy grey) | Same |
| Pipeline on phones | `.pm-connector-v` | Same line, drawn top to bottom through the step icons | Drawn |
| Buttons | `.pm-press` (in `Button`) | Pressed: scale .98 for the length of the press | None |
| Theme switch | `withViewTransition` | Whole page cross-fades once (250 ms) instead of per-element colour transitions | Instant |

Starting states for counters, the connector and wipes are set before first paint by `html.pm-motion`
(inline head script). If the app has not started after 3.5 s the class is removed, so final values always show.

## Spectacles

| Item | Loads | Moves |
| --- | --- | --- |
| WebGL globe (cobe) | After paint, idle, within one screen of view | Idle turn until first touch; then only when dragged |
| MRI viewer (NiiVue) | Only when "Open the 3D scan" is pressed | Auto-spin until first touch of the canvas |
| Hero cells and ultrasound canvases | After paint, idle | Until the reader's first pointer, key or wheel input; then the last frame holds |

All three are a single static frame under `prefers-reduced-motion`, pause off screen and in hidden tabs.

## QA checklist

See the "Project Medicine motion spec and QA checklist" doc for the tickable version.

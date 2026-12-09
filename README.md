# effect-ui-tanstack-charts

An Effect UI counterpart of `@tanstack/charts/react` 1.5.0: one `Chart` component that mounts the framework-neutral renderer of `@tanstack/charts` on a host element, plus re-exports of the seven neutral names a client uses with it.

| | |
| --- | --- |
| Derived from | `@tanstack/charts` `1.5.0`, entry `@tanstack/charts/react` (tag and commit in [UPSTREAM.md](UPSTREAM.md)) |
| Kind | **minimal adapter**, 67 lines by `bun run loc`, binding `@tanstack/charts/dom` (`mountChart`), the framework-neutral entry that the React entry's `RendererChart` does the same work through |
| Tests | **upstream's own tests** of the React entry, copied byte-identical into `upstream/` and ported into `test/`; `test/surface.test.tsx`, `test/types.test.ts` and `test/production.smoke.test.ts` are this port's own |
| Runs on | `effect` 4.2.1 (peer dependency) and `@tanstack/charts` 1.5.0 (dependency). No React at run time. |

Generated with Claude Code. Commits carry no co-author trailer.

## Install

Nothing is published to npm. Install from the repository URL at a commit:

```sh
bun add github:danielterwiel/effect-ui-tanstack-charts#<commit>
```

```ts
import { Chart, defineChart, lineY, scaleLinear } from "effect-ui-tanstack-charts"

const definition = defineChart({
  marks: [lineY(rows, { x: "month", y: "value" })],
  scales: { x: { scale: scaleLinear().domain([1, 12]) }, y: { scale: scaleLinear().domain([0, 100]) } }
})

const view = (h) => Chart(h, { key: "revenue", props: { definition, height: 240, ariaLabel: "Revenue" } })
```

## Exposed surface

| Export | What it is | Upstream counterpart |
| --- | --- | --- |
| `Chart` | an Effect UI component and, as a call `Chart(h, { key, props })`, a typed one that infers the datum and coordinate types from `definition` | `Chart` of `@tanstack/charts/react` |
| `ChartProps`, `ChartCommonProps` | the props, as upstream declares them, with `style` as a record of strings and numbers in place of `React.CSSProperties` | same names |
| `defineChart`, `lineY`, `areaY`, `barY` | re-exports, not rewritten | `@tanstack/charts` |
| `scaleLinear`, `scaleBand` | re-exports | `@tanstack/charts/scales/linear`, `/scales/band` |
| `tooltip` | re-export (the core's DOM tooltip, used as `tooltip: { use: tooltip }`) | `@tanstack/charts/tooltip` |

`Chart` takes every prop of the React entry's `Chart`: `definition`, `ariaLabel`, `ariaDescription`, `height`, `aspectRatio`, `width`, `initialWidth`, `className`, `style`, `tabIndex`, `idPrefix`, `renderSvg`, `measureText`, `onFocusChange`, `onFocusGroupChange`, `onSelect`, `onRender`. Callbacks are called by the core outside a handler, so they cannot return a message; a caller that needs to tell its component something does it through a store or a Command it owns.

Anything else of `@tanstack/charts` (other marks, scales, transforms) is the core: import it from `@tanstack/charts` yourself; `Chart` takes the definitions it builds.

## What is missing

- Server rendering and hydration of `Chart` (React's `renderToString` and `hydrateRoot` path, `prerender`). The client renders on the client only, as its tests show. Of the 12 + 8 upstream tests of this group, the ones whose premise is geometry, tab index, ids or markup are ported as `adapted` with a client mount (8 of them, 6 of which fail on the exact string form of the inline style and are listed in `known-failing.json`); 4 remain `not-exposed`.
- The tooltip entry of the React package (`renderTooltipBody`, a React portal for tooltip content) and its `RendererChart`: 4 upstream tests (one of them a table of 2 rows), `not-exposed`. The core's own DOM tooltip works.
- The canvas entry (`CanvasChart`): 4 upstream tests, `not-exposed`. A canvas mark inside an SVG chart does work (the upstream mixed-marks test is ported).
- The table of 7 tests that check the `"use client"` directive is one `not-applicable` test (server components).
- Gate 6 (a fresh agent tries to break it) has not run.

## Upstream tests that fail

6 tests fail in this port. They run on every `bun run test` and stay red: nothing is skipped and no test is changed to hide it. `known-failing.json` holds the list, and `bun run check` fails when the list and the run differ. Each entry is a debt, not a pass.

| Test file | Test | Class | Reason |
| --- | --- | --- | --- |
| `test/Chart.test.tsx` | React adapter › server-renders a deterministic proportional size | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'aspect-ratio:2' cannot match, while the viewBox assertions before it pass. |
| `test/Chart.test.tsx` | React adapter › derives proportional initial geometry from an explicit width | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'width:900px' cannot match, while the viewBox assertions before it pass. |
| `test/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (0) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |
| `test/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (-2) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |
| `test/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (NaN) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |
| `test/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (Infinity) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |

## Screenshot noise, measured

`node scripts/noise.ts 20` takes each of the three allowance states in 20 separate browser sessions per side, in the order original, port, original, port, and compares each run with the first run of its own side and the two sides within a run.

| State | Original against its own first run | Port against its own first run | Original against port, same run | Allowance kept |
| --- | --- | --- | --- | --- |
| line focused by the keyboard | 1 of 19 differ, 5 pixels, 7 levels at most | 0 of 19 | 1 of 20 differ | 0.0011% (5 pixels) |
| line after a click and a hover elsewhere | 6 of 19 differ, 2 pixels, 2 levels at most | 7 of 19 differ, 2 pixels, 2 levels | 0 of 20 (first run) | 0.0005% (2 pixels) |
| bars focused then cleared | 1 of 19 differ, 694 pixels (two gridline rows), 14 levels at most | 1 of 19 differ, 694 pixels, 14 levels | 0 of 20 | 0.15% (694 pixels) |

The original differs from itself in the same places as the port does, so the allowances cover Chromium's own run-to-run noise, not a difference of the port. The counts come from one measurement; the allowance is the largest count seen.

## Why the share of unchanged lines is 41.8% and three tests are listed

The share of upstream lines kept unchanged rose from 29.3% to 41.8% when eight server-render tests were ported as client mounts (only their arrange step changed). It stays under half because the arrange step of every adapted test differs (a harness `render` where React uses `createRoot` and `act`) and 12 tests are `not-exposed` and not ported. Three tests (six table rows: proportional size, explicit width, invalid aspect ratio) are on the ledger because a client mount serializes the inline style as `aspect-ratio: 2 / 1` where React's server string is `aspect-ratio:2`. Measured once: the React original mounted on the client (`createRoot` in jsdom) serializes the host style as `position: relative; width: 100%; aspect-ratio: 2 / 1;` and, for an invalid ratio, `position: relative; width: 480px; height: 320px;`, the same text as the port. So the difference is between server and client rendering, not between React and the port.

## Known differences

- A render with props equal to the last ones is not an update in Effect UI, so `host.update` is not called for it; React calls it for every render of the parent, and the core re-reads the host's computed typography on each `update`. The user-visible effect, measured with the oracle kit: after a style change made on the chart surface from outside (for example `fontFamily: monospace`), a parent re-render with every chart prop stable lays the chart out again on React (`x1="30.41"`) and not on the port (`x1="30.45"`). The core has no public refresh or font observer except its own `FontFaceSet loadingdone` listener, which both sides share. The port's way to ask for it is the `revision` number prop: bump it and the chart updates and re-reads typography as React does on every render. The oracle scenario "a parent render with every chart prop stable re-lays-out after a font change" passes `revision` on the port; without it that scenario fails (checked). The remaining difference: a user who changes the surface style from outside and sets no new prop gets no re-layout until the next changed prop.
- `idPrefix` comes from the instance id of Effect UI where React uses `useId`; both are of the form `ts-chart-<id>`, and the oracle treats generated ids alike.
- `definition` is compared by reference (marked with `Equal.byReferenceUnsafe`), as React compares it; every other prop is compared as Effect UI compares props.
- The type tests that sit in an `if (false)` block of the upstream file are not kept in `test/Chart.test.tsx`: the JSX harness cannot take type arguments. `test/types.test.ts` holds the equivalent for `Chart(h, { props })`.

## Gate 3: what the laws cover

The binding holds no state of its own: the Model is `null`, and the only handle (the core's host) lives inside the mount and is destroyed by its release. So there is no state machine to model. `laws/chart.oracle.test.tsx` states five laws about what the binding does with its props (host class and inline layout, SVG size, redraw on a new definition object, resource ids, cleanup on removal), each with an independent model, and `bun run gap` mutates `src/index.ts`. 65 of 76 mutants are killed. The 11 survivors are Schema declarations that Effect UI reads for types only, the empty `update` and the `$.set(null)` of a component with no state, the mount's final `Component.noop` (unreachable: the body waits on its change stream until the element goes), a skipped `undefined` style value, and the `Equal.byReferenceUnsafe` mark in `init`, whose only effect is to skip a deep comparison of a large definition (a cost, not a behaviour).

## Measured

All on this machine, Chromium 156, `effect` 4.2.1, React 19.2.8.

| What | Result | Command |
| --- | --- | --- |
| Source size | 67 lines | `bun run loc` |
| Upstream tests | 29 in 4 files: 16 adapted, 1 not-applicable, 12 not-exposed, 0 missing, 3 failing (6 table rows, listed) | `bun run check` |
| Oracle | 45 hand-written scenarios and 120 generated sequences, 784 steps compared, 0 mismatches | `bun run oracle` |
| Laws and gap check | 5 laws, 43 of 43 tests, 65 of 76 mutants killed (re-run after the `revision` prop; no surviving mutant concerns it) | `bun run laws`, `bun run gap` |
| Screenshots | 9 pairs, 6 identical in every run; 3 states carry a stated allowance for Chromium noise measured in 20 separate sessions per side (see below); 13 runs in a row pass | `bun run screens` |
| Bench, 10,000-point line chart, 12 runs | first mount 23.8 ms against 23.1 ms for React (1.03x, slower); 200 data updates 1,662.1 ms against 1,684.6 ms (0.99x); minimal consumer bundle 94.6 kB gzip against 89.8 kB (1.05x, larger); long tasks equal | `bun run bench` |

## Proof

Every number below is written by a script in this repository; the command is in the report it names.

| Gate | Report | Command |
| --- | --- | --- |
| 1. Upstream tests, same premise | [PARITY.md](PARITY.md) | `bun run check` |
| 2. The React original as the oracle, in Chromium | [ORACLE.md](ORACLE.md) | `bun run oracle` |
| 3. Laws, models, mutants | [LAWS.md](LAWS.md), [GAPS.md](GAPS.md) | `bun run laws`, `bun run gap` |
| 4. Screenshots of both, same states | [evidence/SCREENS.md](evidence/SCREENS.md) | `bun run screens` |
| 5. Performance | [BENCH.md](BENCH.md) | `bun run bench` |

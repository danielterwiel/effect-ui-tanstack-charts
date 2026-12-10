# @danielterwiel/effect-ui-tanstack-charts

TanStack Charts for Effect UI, the UI library that ships in the [`effect`](https://www.npmjs.com/package/effect) package as `effect/ui`: a minimal adapter that is the counterpart of `@tanstack/charts/react` 1.5.0, one `Chart` component that mounts the framework-neutral renderer of [`@tanstack/charts`](https://www.npmjs.com/package/@tanstack/charts) on a host element, with no React at run time.

> **Experimental.** Every export of `effect/ui` and `effect/ui/html` is marked `@stability experimental` in `effect` 4.2.1, and this package is built on them, so it is experimental too: a later `effect` may break it.
>
> It was tested with `effect` 4.2.1 and with no other version, so its peer dependency is exactly `4.2.1`. What you see when you add this package, without `effect@4.2.1` on the same line, to a project that has another `effect` (measured with npm 11.20.0 and bun 1.4.5, with `effect` 4.2.0 in the project):
>
> - npm, when the project's range for `effect` admits 4.2.1 (`^4.2.0`): it installs this package and moves `effect` to 4.2.1.
> - npm, when the project's range excludes 4.2.1 (an exact `4.2.0`): it stops with `ERESOLVE unable to resolve dependency tree` and names `peer effect@"4.2.1" from @danielterwiel/effect-ui-tanstack-charts@0.1.0`. `--force` and `--legacy-peer-deps` install it anyway, against a version it was never run with.
> - bun, with an exact `4.2.0`: it installs this package without a warning and leaves `effect` at 4.2.0. Check the version yourself.

## Install

```sh
npm install @danielterwiel/effect-ui-tanstack-charts effect@4.2.1
```

```sh
bun add @danielterwiel/effect-ui-tanstack-charts effect@4.2.1
```

ESM only. Besides the `effect` peer, this package has one direct dependency, `@tanstack/charts` 1.5.0, pinned exactly and used unchanged; with what the core itself depends on (`d3-*` and their types) the install line above puts 45 packages in an empty project. The package re-exports the names a chart definition needs from it, so most apps import from this package alone.

## Usage

```ts
import { Effect, Layer, Schema } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Chart, defineChart, lineY, scaleLinear } from "@danielterwiel/effect-ui-tanstack-charts"

const rows = [
  { id: "jan", month: 1, value: 8 },
  { id: "feb", month: 2, value: 12 },
  { id: "mar", month: 3, value: 9 }
]

const revenue = defineChart({
  marks: [lineY(rows, { x: "month", y: "value", key: "id" })],
  scales: {
    x: { scale: scaleLinear().domain([1, 3]) },
    y: { scale: scaleLinear().domain([0, 15]) }
  }
})

const App = Html.component({
  name: "App",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.main.children(
      h.h1.children("Revenue"),
      Chart(h, { key: "revenue", props: { definition: revenue, width: 480, height: 240, ariaLabel: "Revenue by month" } })
    )
})

const root = document.getElementById("root")
if (root !== null) {
  Effect.runFork(Layer.launch(BrowserHost.mount(App, {}, root)))
}
```

This is a whole entry file for a page that has an element with the id `root`. It draws a line chart of three points in a 480 by 240 frame, labelled "Revenue by month"; focusing the chart puts the focus mark on its first point, "jan", and the right arrow key moves it to "feb".

The block above is tested as it stands: `scripts/readme-example.test.ts`, part of `bun run check`, reads it from this file, compiles it against the declarations the package ships, runs it against the built package imported by its name, focuses the chart, sends the key and looks for the mark after each.

## Exposed surface

| Export | What it is | Upstream counterpart |
| --- | --- | --- |
| `Chart` | an Effect UI component and, as a call `Chart(h, { key, props })`, a typed one that infers the datum and coordinate types from `definition` | `Chart` of `@tanstack/charts/react` |
| `ChartProps`, `ChartCommonProps`, `StyleValue` | the props, as upstream declares them, with `style` as a record of strings and numbers in place of `React.CSSProperties`, and one more prop, `revision` | same names |
| `defineChart`, `lineY`, `areaY`, `barY` | re-exports, not rewritten | `@tanstack/charts` |
| `scaleLinear`, `scaleBand` | re-exports | `@tanstack/charts/scales/linear`, `/scales/band` |
| `tooltip` | re-export (the core's DOM tooltip, used as `tooltip: { use: tooltip }`) | `@tanstack/charts/tooltip` |

`Chart` takes every prop of the React entry's `Chart`: `definition`, `ariaLabel`, `ariaDescription`, `height`, `aspectRatio`, `width`, `initialWidth`, `className`, `style`, `tabIndex`, `idPrefix`, `renderSvg`, `measureText`, `onFocusChange`, `onFocusGroupChange`, `onSelect`, `onRender`, and `revision` (see "Known differences from the React entry"). Callbacks are called by the core outside a handler, so they cannot return a message; a caller that needs to tell its component something does it through a store or a Command it owns.

Anything else of `@tanstack/charts` (other marks, scales, transforms) is the core: import it from `@tanstack/charts` yourself; `Chart` takes the definitions it builds.

Not exposed, by choice: server rendering and hydration of `Chart` (React's `renderToString` and `hydrateRoot` path, `prerender`; this package renders on the client only), the tooltip entry of the React package (`renderTooltipBody`, a React portal for tooltip content, and its `RendererChart`; the core's own DOM tooltip works) and the canvas entry (`CanvasChart`; a canvas mark inside an SVG chart does work). The 12 upstream tests of those three groups (4 each) are `not-exposed` in [PARITY.md][parity]. One more upstream test, the table of 7 cases that check the `"use client"` directive, is `not-applicable` (server components).

## Known differences from the React entry

- A render with props equal to the last ones is not an update in Effect UI, so `host.update` is not called for it; React calls it for every render of the parent, and the core re-reads the host's computed typography on each `update`. The user-visible effect, measured: after a style change made on the chart surface from outside (for example `fontFamily: monospace`), a parent re-render with every chart prop stable lays the chart out again on React (`x1="30.41"`) and not on this package (`x1="30.45"`). The core has no public refresh or font observer except its own `FontFaceSet loadingdone` listener, which both sides share. The way to ask for it is the `revision` number prop: bump it and the chart updates and re-reads typography as React does on every render. The scenario "a parent render with every chart prop stable re-lays-out after a font change" in the comparison in Chromium passes `revision`; without it that scenario fails (checked). The remaining difference: a user who changes the surface style from outside and sets no new prop gets no re-layout until the next changed prop.
- `idPrefix` comes from the instance id of Effect UI where React uses `useId`; both are of the form `ts-chart-<id>`, and the comparison treats generated ids alike.
- `definition` is compared by reference (marked with `Equal.byReferenceUnsafe`), as React compares it; every other prop is compared as Effect UI compares props.
- The type tests that sit in an `if (false)` block of the upstream file are not kept in `test/Chart.test.tsx`: the JSX harness cannot take type arguments. `test/types.test.ts` holds the equivalent for `Chart(h, { props })`.
- Server rendering and hydration are not available (see "Exposed surface"). A client mount serializes the inline style of the host as the browser does (`aspect-ratio: 2 / 1`), where React's server string is `aspect-ratio:2`; this is why 3 upstream tests are on the ledger of known failures below.
- Several prop changes in one task reach the core as one update (`onRender` once); React does the same when it batches them, and with a synchronous commit for each it calls `onRender` for each. The drawn result is equal.
- Speed and size, medians of 12 runs in Chromium with a 10,000-point line chart: first mount 23.8 ms against 23.1 ms for React (1.03x, slower); 200 data updates 1,662.1 ms against 1,684.6 ms (0.99x); a minimal consumer bundle of 94.6 kB gzip against 89.8 kB (1.05x, larger); long tasks equal ([BENCH.md][bench]).

## How it was verified

The package was checked against `@tanstack/charts/react` 1.5.0 on React 19.2.8, with `effect` 4.2.1, in Chromium 156.0.8078.4 and in jsdom. Every number below was measured in the [repository][repository] and is written by a script there into the report named beside it; none of those files is in the npm package.

| Check | Result | Report | Command | Clock |
| --- | --- | --- | --- | --- |
| Upstream's own tests of the React entry, copied byte for byte and adapted to a client mount (29 tests in 4 files) | 16 adapted, 1 not-applicable, 12 not-exposed, 0 missing; **3 upstream tests fail and are on the ledger of known failures below** (6 rows, as one of the 3 is a table of 4 cases). The unchanged share of upstream's lines is 41.8% (536 of 1,283), because the arrange step of every adapted test differs (a harness `render` where React uses `createRoot` and `act`) | [PARITY.md][parity] | `bun run check` | Fake timers in jsdom |
| Tests of this repository: `test/surface.test.tsx`, `test/early-window.test.ts`, `test/types.test.ts`, `test/exports.test.ts`, `test/style-values.test.tsx` (the caller's style against React DOM's own writes) and `test/production.smoke.test.ts` (29 tests), the tooling's own tests and the usage example | `bun run check` runs 403 tests in all: 397 pass, 6 fail (the ledger rows), 0 are skipped | [PARITY.md][parity] | `bun run check` | Fake timers in jsdom |
| The React original and this package side by side in Chromium, compared after the mount and after every step: tags, every attribute, classes, inline styles, text, focus, every callback with its arguments, return values and uncaught errors. The scenarios set `definition`, `ariaLabel`, `height`, `className`, `ariaDescription`, `aspectRatio`, `initialWidth`, `tabIndex`, `idPrefix`, `onFocusChange` and `onSelect` | 49 hand-written scenarios and 120 generated sequences, 798 steps compared, 0 mismatches | [ORACLE.md][oracle] | `bun run oracle` | Real |
| Laws over generated histories (host class and inline layout, SVG size, redraw on a new definition object, resource ids, cleanup on removal), and mutants of `src/index.ts` against those laws | 5 laws with 5 models, 43 of 43 tests pass; the laws reject 66 of 77 mutants (85.7%) and let 11 through | [LAWS.md][laws], [GAPS.md][gaps] | `bun run laws`, `bun run gap` | Fake timers in jsdom |
| Screenshots of both at the same 9 states, compared pixel by pixel | 6 pairs identical in every run; 3 states carry a stated allowance for Chromium's own noise (below); the worst difference is 0.00% in the last run and was 0.0004% in the one before; 13 runs in a row pass | [evidence/SCREENS.md][screens] | `bun run screens` | Real, read once the page is still |
| Speed and bundle size of both | see "Known differences from the React entry" | [BENCH.md][bench] | `bun run bench` | Real |
| The usage example of this file | compiles and runs against the built package (see "Usage"). The packed package was also installed with npm into an empty project, beside `effect` 4.2.1, and the example was run there from the README inside the package | none | `bun run check` | Real, in jsdom |

### The three upstream tests that fail

Three tests of upstream's own suite are on the ledger of known failures, six rows in all because one is a table of four cases: `server-renders a deterministic proportional size`, `derives proportional initial geometry from an explicit width` and `falls back consistently for an invalid aspect ratio` (0, -2, NaN, Infinity). Upstream renders them to a string on the server; here they are ported as client mounts (only their arrange step changed). Their viewBox assertions pass, and the assertion on the server string cannot: a client mount serializes the inline style as the browser does, with spaces, as `aspect-ratio: 2 / 1`, where React's server string is `aspect-ratio:2`. The React original mounted on the client (`createRoot` in jsdom), measured once, gives the same text as this package: `position: relative; width: 100%; aspect-ratio: 2 / 1;` and, for an invalid ratio, `position: relative; width: 480px; height: 320px;`. So the difference is between server and client rendering, not between React and this package. The tests are not skipped and not changed.

### Screenshot noise, measured

`node scripts/noise.ts 20` takes each of the three allowance states in 20 separate browser sessions per side, in the order original, port, original, port, and compares each run with the first run of its own side and the two sides within a run.

| State | Original against its own first run | Port against its own first run | Original against port, same run | Allowance kept |
| --- | --- | --- | --- | --- |
| line focused by the keyboard | 1 of 19 differ, 5 pixels, 7 levels at most | 0 of 19 | 1 of 20 differ | 0.0011% (5 pixels) |
| line after a click and a hover elsewhere | 6 of 19 differ, 2 pixels, 2 levels at most | 7 of 19 differ, 2 pixels, 2 levels | 0 of 20 (first run) | 0.0005% (2 pixels) |
| bars focused then cleared | 1 of 19 differ, 694 pixels (two gridline rows), 14 levels at most | 1 of 19 differ, 694 pixels, 14 levels | 0 of 20 | 0.15% (694 pixels) |

The original differs from itself in the same places as the port does, so the allowances cover Chromium's own run-to-run noise, not a difference of the port. The counts come from one measurement; the allowance is the largest count seen.

### What the laws leave out

The binding holds no state of its own: the model is `null`, and the only handle (the core's host) lives inside the mount and is destroyed by its release, so there is no state machine to model. The laws state what the binding does with its props, and `bun run gap` mutates `src/index.ts` in 77 small ways: 66 are killed, 11 survive. The 11 are Schema declarations that Effect UI reads for types only, the empty `update` and the `$.set(null)` of a component with no state, the mount's final `Component.noop` (unreachable: the body waits on its change stream until the element goes), a skipped `undefined` style value, and the `Equal.byReferenceUnsafe` mark in `init`, whose only effect is to skip a deep comparison of a large definition (a cost, not a behaviour). No surviving mutant concerns `revision`; it is covered by two adapted upstream tests and a scenario of the comparison.

### What an independent review found

The finished package was reviewed from a fresh clone, with scenarios of the review's own against both implementations in Chromium. Each finding is fixed or listed:

- Fixed: a parent render with stable props does not lay the chart out again after a style change from outside (`x1="30.41"` against `x1="30.45"`). The `revision` prop was added and the difference is listed under "Known differences from the React entry".
- Fixed: two adapted tests passed a new closure on the second render, so they proved "a changed prop refreshes typography" rather than upstream's "an equal re-render refreshes typography". They now bump `revision`, with expectations unchanged.
- Fixed: server-render tests whose premise (geometry, tab index, ids, markup) a client mount also has were `not-exposed`; eight are now adapted as client mounts; three of those fail for the reason above and are on the ledger.
- Fixed: the screenshot comparison failed in one run of three on 2 pixels of Chromium's own noise. The three states now carry a measured allowance (below).
- Fixed: `className` was put on the SVG as well as on the host, where the React entry puts it on the host only, so a caller's padding, border and background were drawn twice. A test and a scenario of the comparison now read the class of the SVG.
- Fixed: the sentence about what the usage example shows was true of the test and not of a browser, where the chart has the focus before a key reaches it.
- Fixed: the caller's `style` knew 10 unitless names where React DOM knows 59, so `gridRow: 2`, `columnCount: 3`, `scale: 2` and `WebkitLineClamp: 3` got `px`, a bare `0` was written as `0px`, and a string kept its spaces. The list is now React DOM's own, vendor forms included, and `float` is written as `cssFloat`. A test compares every name with what React DOM writes, and a scenario of the comparison in Chromium sets such a style (red without the fix).
- Checked, nothing lost: props that change between the mount and the first task after it all reach the chart (`test/early-window.test.ts`).
- Noted, nothing to fix: `definition` by reference, equal props and in-place mutation behave the same on both sides in every case the review tried; hover, resize and removal leave no listener, timer or observer behind in the adapter.

### What is not proven

- No version of `effect` other than 4.2.1 was tried, and no version of `@tanstack/charts` other than 1.5.0.
- Every browser check ran in Chromium only.
- The comparison in Chromium does not set `width`, `renderSvg`, `measureText`, `onFocusGroupChange` or `onRender`; `width`, `renderSvg` and `onRender` are covered by the tests in jsdom.
- Whether a web font that finishes loading is handled alike on both sides was not tested; both share the core's `FontFaceSet loadingdone` listener.
- Server rendering and hydration are not available and not tested.
- The 0.15% allowance for one screenshot state is a tolerance, not a proof of identical pixels; its cause (Chromium's raster of thin lines) is inferred from the positions of the pixels, and was not reproduced in isolation.
- The usage example is run in jsdom, not in a browser; it gives the chart a fixed width and height, so no layout is needed.

### Running the checks

```sh
git clone https://github.com/danielterwiel/effect-ui-tanstack-charts
cd effect-ui-tanstack-charts
mise trust && mise install
bun install
bun run check
bun run check:browser
```

`bun run check` is typecheck, build, tests and parity; the build comes before the tests, so the test of the usage example runs against a fresh `dist/`. The test step runs every test and passes only when the failing tests are exactly the ones listed in `known-failing.json`; `bun run known-failing --write` rewrites the section "Upstream tests that fail" below from that file. `bun run check:browser` runs the comparison and the screenshots, one after the other, each in Chromium; they serve on `127.0.0.1` ports 4750 (comparison), 4751 (screenshots) and 4752 (bench). `dist/` is committed, so a build must leave `git status` clean. [TEMPLATE.md][template] describes every script.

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

## Licence and attribution

MIT. [LICENSE](https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/LICENSE), which is in the package, keeps upstream's copyright line (Copyright (c) 2026-present Tanner Linsley) and adds the package's (Copyright (c) 2026 danielterwiel).

This is a minimal adapter over `@tanstack/charts` 1.5.0, a dependency used unchanged and never copied, and an Effect UI counterpart of its `@tanstack/charts/react` entry (tag `v1.5.0`, commit `b236dae2d57f1921b9e0296b6ecf023bf012bb5f`). Nothing of the entry's source is in the package: the 67 lines of `src/` are written for Effect UI, and only upstream's tests are copied, into the repository. [UPSTREAM.md][upstream] lists what was taken and how to check it. This package is not affiliated with TanStack or its authors, nor endorsed by them.

Generated with Claude Code.

[repository]: https://github.com/danielterwiel/effect-ui-tanstack-charts
[parity]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/PARITY.md
[oracle]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/ORACLE.md
[laws]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/LAWS.md
[gaps]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/GAPS.md
[screens]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/evidence/SCREENS.md
[bench]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/BENCH.md
[template]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/TEMPLATE.md
[upstream]: https://github.com/danielterwiel/effect-ui-tanstack-charts/blob/main/UPSTREAM.md

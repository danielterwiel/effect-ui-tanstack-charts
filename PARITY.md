# Parity with the original tests

Written by `bun run parity` from `upstream/` (originals) and `test/` (port). Do not edit by hand: reasons live in `parity.overrides.json` and `known-failing.json`.

Result: **PASS, with 3 original test(s) failing (6 entries in known-failing.json)**

## Totals

| Measure | Count |
| --- | --- |
| Original test files | 4 |
| Original tests | 29 |
| ported (nothing but imports changed) | 0 |
| adapted (reason recorded) | 16 |
| not-applicable (reason recorded) | 1 |
| not-exposed (API named) | 12 |
| missing | 0 |
| failing (listed in known-failing.json) | 3 |
| Entries in known-failing.json | 6 |
| Entries in known-failing.json that match no original test | 0 |
| Of the ported and adapted: skipped or todo in the original too | 0 |
| Fewer expect calls than the original, reason recorded | 0 |
| Tests only in the port | 18 |
| Original lines unchanged, files with a counterpart | 41.8% (536 of 1,283) |
| Problems | 0 |

## Files

| Original file | Tests | ported | adapted | not-applicable | not-exposed | missing | failing (listed) | Only in the port | Lines unchanged | Code outside the tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `upstream/CanvasChart.test.tsx` | 4 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/Chart.test.tsx` | 22 | 0 | 15 | 0 | 7 | 0 | 3 | 0 | 42.0% (522 of 1243) | changed |
| `upstream/exports.test.ts` | 2 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 35.0% (14 of 40) | same |
| `upstream/tooltip.test.tsx` | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | no counterpart | no counterpart |

## failing (listed in known-failing.json)

These original tests fail in the port. They run on every `bun run test` and stay red; each entry is a debt, not a pass.

| Original file | Test | Class | Reason |
| --- | --- | --- | --- |
| `upstream/Chart.test.tsx` | React adapter › server-renders a deterministic proportional size | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'aspect-ratio:2' cannot match, while the viewBox assertions before it pass. |
| `upstream/Chart.test.tsx` | React adapter › derives proportional initial geometry from an explicit width | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'width:900px' cannot match, while the viewBox assertions before it pass. |
| `upstream/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (0) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |
| `upstream/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (-2) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |
| `upstream/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (NaN) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |
| `upstream/Chart.test.tsx` | React adapter › falls back consistently for an invalid aspect ratio (Infinity) | other | The client mount serializes the inline style as the browser does, with spaces, so the original's server-string assertion for 'height:320px' cannot match, while the viewBox assertions before it pass. |

## adapted

The test was rewritten to run on Effect UI; its premise must be the same as the original's.

| Original file | Tests | Reason |
| --- | --- | --- |
| `upstream/Chart.test.tsx` | 1: React adapter › positions framework tick content from resolved layout across size and direction changes | createRoot and act become render and rerender of the harness; React.createRef becomes a plain ref object; the expectations are unchanged |
| `upstream/Chart.test.tsx` | 1: React adapter › builds and serializes a client-only chart once before parent layout effects | the parent is an Effect UI component whose element mount observes the SVG, the nearest thing to a parent layout effect; Chart is called as a child component |
| `upstream/Chart.test.tsx` | 1: React adapter › avoids a post-mount font read but refreshes typography on later updates | the second render bumps the revision prop, this port's documented way to ask for the re-layout that React does on every render; the expectations are unchanged |
| `upstream/Chart.test.tsx` | 6: React adapter › server-renders the complete shared SVG renderer output; React adapter › server-renders a deterministic proportional size; React adapter › derives proportional initial geometry from an explicit width; React adapter › falls back consistently for an invalid aspect ratio (%s); React adapter › server-renders an explicit SVG tab index; React adapter › server-renders unique scoped resource IDs for sibling charts | the arrange step mounts the chart on the client in a detached container and reads container.innerHTML where upstream reads the renderToString output; every assert line is upstream's |
| `upstream/Chart.test.tsx` | 1: React adapter › server-renders Canvas marks between SVG layers when a mark opts in | the arrange step mounts the chart on the client in a detached container and reads container.innerHTML where upstream reads the renderToString output; every assert line is upstream's, and canvas contexts are mocked as in the mixed-marks test |
| `upstream/Chart.test.tsx` | 1: React adapter › server-renders focus-disabled markup and hydrates it without replacing the SVG | the arrange step mounts on the client and re-renders in place where upstream hydrates; the tab index, the missing focus layer and the unchanged SVG are asserted as upstream does |
| `upstream/Chart.test.tsx` | 1: React adapter › bridges pointer focus to the original datum | createRoot becomes render; the parent useState that only stored the focused point is dropped, the callback still receives it |
| `upstream/Chart.test.tsx` | 2: React adapter › exposes controlled focus through the SVG render context; React adapter › mounts mixed marks without breaking the SVG render callback | createRoot becomes render of the harness; the expectations are unchanged |
| `upstream/Chart.test.tsx` | 1: React adapter › preserves the chart DOM when the definition is stable | createRoot and root.render become render and rerender; the second render bumps the revision prop so that an update with a stable definition really happens |
| `upstream/exports.test.ts` | 1: React package exports › resolves every manifest entry | the manifest is this package's, so the specifier is effect-ui-tanstack-charts; the check is the same |

## not-applicable

Allowed only for a concept that cannot exist outside React. Hard to port is not a reason.

| Original file | Tests | Concept | Reason |
| --- | --- | --- | --- |
| `upstream/exports.test.ts` | 1: React package exports › preserves the client boundary when compiling %s | server-components | The directive 'use client' marks a React Server Components boundary; Effect UI has no server components. |

## not-exposed

Tests of an API this adapter does not expose.

| Original file | Tests | API |
| --- | --- | --- |
| `upstream/CanvasChart.test.tsx` | all 4 | `CanvasChart of the React canvas entry (./canvas): the client draws SVG charts only` |
| `upstream/Chart.test.tsx` | 3: React adapter › updates custom tooltip bodies when only the primary series changes; React adapter › composes a custom tooltip with the default body and dismisses a pinned portal; React adapter › mounts a pin-only tooltip body only for the pinned lifecycle | `TooltipChart and RendererChart of the React tooltip entry (renderTooltipBody, a React portal for tooltip content); the adapter exposes the core DOM tooltip only` |
| `upstream/Chart.test.tsx` | 4: React adapter › mounts an application-owned client-only chart after hydration without a mismatch; React adapter › keeps complete SSR markup and hydration identity in Strict Mode; React adapter › hydrates mixed server markup without replacing its layers; React adapter › hydrates complete server markup without replacing the SVG | `server prerender and hydration of Chart (renderToString, hydrateRoot, the prerender path of RendererChartImplementation); the adapter renders on the client only` |
| `upstream/tooltip.test.tsx` | all 1 | `TooltipChart and RendererChart of the React tooltip entry (renderTooltipBody, a React portal for tooltip content); the adapter exposes the core DOM tooltip only` |

## Test files only in the port

| File | Tests |
| --- | --- |
| `test/early-window.test.ts` | 2 |
| `test/production.smoke.test.ts` | 1 |
| `test/style-values.test.tsx` | 3 |
| `test/surface.test.tsx` | 10 |
| `test/types.test.ts` | 2 |

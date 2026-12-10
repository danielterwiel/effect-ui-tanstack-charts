# Gap check: mutants against the laws

Written by `bun run gap` with @tanstack/oracles 0.0.1 (`oracle-gaps`), seed 1. A mutant is one small change to an owned source file; it is killed when a law rejects it and is a gap when no law does.

GATE 3: laws 5, models 5, mutants 66/77 = 85.7%; @tanstack/oracles 0.0.1; bun run gap

| Measure | Value |
| --- | --- |
| Source files mutated | `src/index.ts` |
| Mutants | 77 |
| Killed by a law | 66 |
| Gaps | 11 |
| Score | 85.7% |
| Gaps: survived | 10 |
| Gaps: unreached | 1 |

## Baseline

| Oracle file | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| `laws/chart.oracle.test.tsx` | 43 | 0 | 0 |

## Gaps

| Mutant | Where | Class | Change | Detail |
| --- | --- | --- | --- | --- |
| `index.ts:M4` | `src/index.ts:58` in `cssText` | survived | `value === undefined` to `false` (if-false) |  |
| `index.ts:M22` | `src/index.ts:67` in `Surface` | survived | `args: { props: Schema.Any, idPrefix: Schema.String }` to `(nothing)` (field-drop) |  |
| `index.ts:M24` | `src/index.ts:67` in `Surface` | survived | `idPrefix: Schema.String` to `(nothing)` (field-drop) |  |
| `index.ts:M40` | `src/index.ts:79` in `Surface` | unreached | `Component.noop` to `undefined` (return-undefined) |  |
| `index.ts:M44` | `src/index.ts:89` in `ChartComponent` | survived | `props: Props` to `(nothing)` (field-drop) |  |
| `index.ts:M45` | `src/index.ts:90` in `ChartComponent` | survived | `model: Schema.Null` to `(nothing)` (field-drop) |  |
| `index.ts:M46` | `src/index.ts:91` in `ChartComponent` | survived | `message: Schema.Never` to `(nothing)` (field-drop) |  |
| `index.ts:M48` | `src/index.ts:94` in `init` | survived | `keepByReference($.props)` to `;` (delete-call) |  |
| `index.ts:M49` | `src/index.ts:95` in `init` | survived | `$.set(null)` to `undefined` (return-undefined) |  |
| `index.ts:M50` | `src/index.ts:95` in `init` | survived | `$.set(null)` to `undefined` (value-undefined) |  |
| `index.ts:M53` | `src/index.ts:101` in `update` | survived | `update: ($) => $.model` to `(nothing)` (field-drop) |  |

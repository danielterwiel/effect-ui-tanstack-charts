# Gap check: mutants against the laws

Written by `bun run gap` with @tanstack/oracles 0.0.1 (`oracle-gaps`), seed 1. A mutant is one small change to an owned source file; it is killed when a law rejects it and is a gap when no law does.

GATE 3: laws 5, models 5, mutants 64/75 = 85.3%; @tanstack/oracles 0.0.1; bun run gap

| Measure | Value |
| --- | --- |
| Source files mutated | `src/index.ts` |
| Mutants | 75 |
| Killed by a law | 64 |
| Gaps | 11 |
| Score | 85.3% |
| Gaps: survived | 10 |
| Gaps: unreached | 1 |

## Baseline

| Oracle file | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| `laws/chart.oracle.test.tsx` | 43 | 0 | 0 |

## Gaps

| Mutant | Where | Class | Change | Detail |
| --- | --- | --- | --- | --- |
| `index.ts:M3` | `src/index.ts:56` in `cssText` | survived | `value === undefined` to `false` (if-false) |  |
| `index.ts:M20` | `src/index.ts:66` in `Surface` | survived | `args: { props: Schema.Any, idPrefix: Schema.String }` to `(nothing)` (field-drop) |  |
| `index.ts:M22` | `src/index.ts:66` in `Surface` | survived | `idPrefix: Schema.String` to `(nothing)` (field-drop) |  |
| `index.ts:M38` | `src/index.ts:78` in `Surface` | unreached | `Component.noop` to `undefined` (return-undefined) |  |
| `index.ts:M42` | `src/index.ts:88` in `ChartComponent` | survived | `props: Props` to `(nothing)` (field-drop) |  |
| `index.ts:M43` | `src/index.ts:89` in `ChartComponent` | survived | `model: Schema.Null` to `(nothing)` (field-drop) |  |
| `index.ts:M44` | `src/index.ts:90` in `ChartComponent` | survived | `message: Schema.Never` to `(nothing)` (field-drop) |  |
| `index.ts:M46` | `src/index.ts:93` in `init` | survived | `keepByReference($.props)` to `;` (delete-call) |  |
| `index.ts:M47` | `src/index.ts:94` in `init` | survived | `$.set(null)` to `undefined` (return-undefined) |  |
| `index.ts:M48` | `src/index.ts:94` in `init` | survived | `$.set(null)` to `undefined` (value-undefined) |  |
| `index.ts:M51` | `src/index.ts:100` in `update` | survived | `update: ($) => $.model` to `(nothing)` (field-drop) |  |

# Gap check: mutants against the laws

Written by `bun run gap` with @tanstack/oracles 0.0.1 (`oracle-gaps`), seed 1. A mutant is one small change to an owned source file; it is killed when a law rejects it and is a gap when no law does.

GATE 3: laws 5, models 5, mutants 65/76 = 85.5%; @tanstack/oracles 0.0.1; bun run gap

| Measure | Value |
| --- | --- |
| Source files mutated | `src/index.ts` |
| Mutants | 76 |
| Killed by a law | 65 |
| Gaps | 11 |
| Score | 85.5% |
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
| `index.ts:M39` | `src/index.ts:78` in `Surface` | unreached | `Component.noop` to `undefined` (return-undefined) |  |
| `index.ts:M43` | `src/index.ts:88` in `ChartComponent` | survived | `props: Props` to `(nothing)` (field-drop) |  |
| `index.ts:M44` | `src/index.ts:89` in `ChartComponent` | survived | `model: Schema.Null` to `(nothing)` (field-drop) |  |
| `index.ts:M45` | `src/index.ts:90` in `ChartComponent` | survived | `message: Schema.Never` to `(nothing)` (field-drop) |  |
| `index.ts:M47` | `src/index.ts:93` in `init` | survived | `keepByReference($.props)` to `;` (delete-call) |  |
| `index.ts:M48` | `src/index.ts:94` in `init` | survived | `$.set(null)` to `undefined` (return-undefined) |  |
| `index.ts:M49` | `src/index.ts:94` in `init` | survived | `$.set(null)` to `undefined` (value-undefined) |  |
| `index.ts:M52` | `src/index.ts:100` in `update` | survived | `update: ($) => $.model` to `(nothing)` (field-drop) |  |

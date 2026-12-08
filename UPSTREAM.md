# Upstream

| | |
| --- | --- |
| Package | `@tanstack/charts` (its `@tanstack/charts/react` entry is built from `packages/react-charts`, published as part of it) |
| Repository | https://github.com/TanStack/charts |
| Version | 1.5.0 |
| Tag | `v1.5.0` |
| Commit | `b236dae2d57f1921b9e0296b6ecf023bf012bb5f` |
| Licence | MIT |
| Fetched on | 2026-12-08 |
| Core adapted | `@tanstack/charts/dom` (`mountChart`) of the same package, pinned exactly at 1.5.0 as a dependency |

## What was taken

| From upstream | To here | How |
| --- | --- | --- |
| `packages/react-charts/src/Chart.test.tsx`, `tooltip.test.tsx`, `CanvasChart.test.tsx`, `exports.test.ts` | `upstream/` | byte-identical, never edited |
| `LICENSE` | `upstream/LICENSE` and the top of `LICENSE` | byte-identical |

Nothing of `packages/react-charts/src/Chart.tsx` or `RendererChart.tsx` is copied. `src/index.ts` follows what they do for the exposed surface: a host element and a surface element with the same class names and inline style, `mountChart` on the surface, `update` after a prop change, `destroy` on removal.

The tests of the framework-neutral core are not React tests and are not ported: `packages/charts-core/src` holds 101 test files with 1,189 tests, `charts-scales` 5 files with 23, `charts-fixtures` 2 files with 6 (counted by their `it(` and `test(` calls). The core is used unchanged.

## How to check the copy

```sh
git clone --depth 1 --branch v1.5.0 https://github.com/TanStack/charts .cache/upstream
for f in Chart.test.tsx tooltip.test.tsx CanvasChart.test.tsx exports.test.ts; do diff .cache/upstream/packages/react-charts/src/$f upstream/$f; done
diff .cache/upstream/LICENSE upstream/LICENSE
npm view @tanstack/charts@1.5.0 dist.tarball dependencies
```

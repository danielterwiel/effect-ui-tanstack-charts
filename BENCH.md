# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 28.3 ms against 27.1 ms for the original (1.04x).
- SLOWER: 200 data updates: port median 1832.7 ms against 1820.6 ms for the original (1.01x).
- LARGER: the minimal consumer bundle of the port is 94.6 kB gzip against 89.8 kB for the original (1.05x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 281206 (281.2 kB) | 89769 (89.8 kB) |
| port | 1 | 276154 (276.2 kB) | 94598 (94.6 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a line chart with 10,000 points) | 27.1 | 26.4 to 44.2, middle half 26.9 to 28.3 | 28.3 | 27.3 to 32.7, middle half 27.5 to 29.0 | 1.04x | 0 | 0 |
| 200 data updates (a new 10,000-point data set each time, mounted first) | 1820.6 | 1732.8 to 1950.0, middle half 1776.0 to 1878.6 | 1832.7 | 1747.2 to 1938.3, middle half 1781.1 to 1887.2 | 1.01x | 12 in 12 of 12 runs, longest 1950.0 ms | 12 in 12 of 12 runs, longest 1938.0 ms |

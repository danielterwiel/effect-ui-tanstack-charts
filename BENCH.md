# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 23.8 ms against 23.1 ms for the original (1.03x).
- LARGER: the minimal consumer bundle of the port is 94.6 kB gzip against 89.8 kB for the original (1.05x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 281206 (281.2 kB) | 89769 (89.8 kB) |
| port | 1 | 276165 (276.2 kB) | 94609 (94.6 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a line chart with 10,000 points) | 23.1 | 22.8 to 32.1, middle half 23.0 to 23.4 | 23.8 | 23.5 to 24.6, middle half 23.7 to 23.8 | 1.03x | 0 | 0 |
| 200 data updates (a new 10,000-point data set each time, mounted first) | 1684.6 | 1634.3 to 1767.6, middle half 1660.4 to 1721.4 | 1662.1 | 1630.1 to 1751.5, middle half 1642.5 to 1687.9 | 0.99x | 12 in 12 of 12 runs, longest 1767.0 ms | 12 in 12 of 12 runs, longest 1751.0 ms |

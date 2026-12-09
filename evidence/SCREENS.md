# Screenshots: the React original against the port

Written by `bun run screens`. Each state is opened in a fresh agent-browser 0.45.0 session for each side, the steps are replayed, and the two screenshots are compared pixel by pixel.

Result: **PASS**

| Measure | Value |
| --- | --- |
| Screenshot pairs | 9 |
| Worst difference | 0.0004% (line after a click and a hover elsewhere) |
| Pairs over their allowance | 0 |

## Pairs

| State | Size | Pixels that differ | Difference | Allowed | Result |
| --- | --- | --- | --- | --- | --- |
| initial | 640x760 | 0 | 0.00% | 0% | identical |
| bars hovered | 640x760 | 0 | 0.00% | 0% | identical |
| line hovered | 640x760 | 0 | 0.00% | 0% | identical |
| sparkline hovered | 640x760 | 0 | 0.00% | 0% | identical |
| line focused by the keyboard | 640x760 | 0 | 0.00% | 0.0011%: Chromium noise, measured in 20 separate sessions per side: the original differs from its own first run in 1 of 19 runs (5 pixels, 7 levels at most), the port in 0 of 19; original against port in the same run: 1 of 20 | identical |
| bars focused then cleared | 640x760 | 0 | 0.00% | 0.15%: Chromium noise, measured in 20 separate sessions per side: the original differs from its own first run in 1 of 19 runs and the port in 1 of 19 (694 pixels in two gridline rows, 14 levels at most each); original against port in the same run: 0 of 20 | identical |
| area clicked | 640x760 | 0 | 0.00% | 0% | identical |
| narrow viewport | 360x900 | 0 | 0.00% | 0% | identical |
| line after a click and a hover elsewhere | 640x760 | 2 | 0.0004% | 0.0005%: Chromium noise, measured in 20 separate sessions per side: the original differs from its own first run in 6 of 19 runs and the port in 7 of 19 (2 pixels, 2 levels at most each) | within the allowance |

## Images

| State | Original | Port | Difference |
| --- | --- | --- | --- |
| initial | ![original](initial.original.png) | ![port](initial.port.png) | ![difference](initial.diff.png) |
| bars hovered | ![original](bars-hovered.original.png) | ![port](bars-hovered.port.png) | ![difference](bars-hovered.diff.png) |
| line hovered | ![original](line-hovered.original.png) | ![port](line-hovered.port.png) | ![difference](line-hovered.diff.png) |
| sparkline hovered | ![original](sparkline-hovered.original.png) | ![port](sparkline-hovered.port.png) | ![difference](sparkline-hovered.diff.png) |
| line focused by the keyboard | ![original](line-focused-by-the-keyboard.original.png) | ![port](line-focused-by-the-keyboard.port.png) | ![difference](line-focused-by-the-keyboard.diff.png) |
| bars focused then cleared | ![original](bars-focused-then-cleared.original.png) | ![port](bars-focused-then-cleared.port.png) | ![difference](bars-focused-then-cleared.diff.png) |
| area clicked | ![original](area-clicked.original.png) | ![port](area-clicked.port.png) | ![difference](area-clicked.diff.png) |
| narrow viewport | ![original](narrow-viewport.original.png) | ![port](narrow-viewport.port.png) | ![difference](narrow-viewport.diff.png) |
| line after a click and a hover elsewhere | ![original](line-after-a-click-and-a-hover-elsewhere.original.png) | ![port](line-after-a-click-and-a-hover-elsewhere.port.png) | ![difference](line-after-a-click-and-a-hover-elsewhere.diff.png) |

## Noise of the browser, measured

The three states with an allowance were taken in 20 separate sessions per side (`node scripts/noise.ts 20`). The original differs from its own first run in 1 of 19 runs (line focused, 5 pixels, 7 levels), 6 of 19 (line after a click, 2 pixels, 2 levels) and 1 of 19 (bars, 694 pixels, 14 levels); the port in 0 of 19, 7 of 19 and 1 of 19 with the same counts. The allowances equal the largest count seen.

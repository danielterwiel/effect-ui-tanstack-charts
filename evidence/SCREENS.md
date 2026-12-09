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
| line focused by the keyboard | 640x760 | 0 | 0.00% | 0.0010%: Chromium rasterises a few anti-aliased pixels of thin chart lines one or two levels apart from one session to the next; found in 2 of 10 runs as 2 isolated pixels of at most 2 levels, the same markup on both sides | identical |
| bars focused then cleared | 640x760 | 0 | 0.00% | 0.20%: Chromium sometimes rasterises two thin gridlines of the bar chart a few levels lighter in one of the two sessions (688 pixels in a band of 2 pixel rows, 8 levels at most, found in 3 of 22 runs); the DOM of both sides is equal at that point (oracle) | identical |
| area clicked | 640x760 | 0 | 0.00% | 0% | identical |
| narrow viewport | 360x900 | 0 | 0.00% | 0% | identical |
| line after a click and a hover elsewhere | 640x760 | 2 | 0.0004% | 0.0010%: Chromium rasterises a few anti-aliased pixels of thin chart lines one or two levels apart from one session to the next; found in 2 of 10 runs as 2 isolated pixels of at most 2 levels, the same markup on both sides | within the allowance |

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

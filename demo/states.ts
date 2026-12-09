import type { DemoState } from "../scripts/screens/types.ts"

const viewport = { width: 640, height: 760 }
const panel = (name: string) => `[data-panel=${name}] svg`

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [], viewport },
  { name: "bars hovered", steps: [["wait", "500"], ["hover", panel("Bars")], ["wait", "1500"]], viewport },
  { name: "line hovered", steps: [["wait", "500"], ["hover", panel("Line")], ["wait", "1500"]], viewport },
  { name: "sparkline hovered", steps: [["wait", "500"], ["hover", panel("Sparkline")], ["wait", "1500"]], viewport },
  { name: "line focused by the keyboard", steps: [["wait", "500"], ["focus", panel("Line")], ["wait", "500"], ["press", "ArrowRight"], ["wait", "500"], ["press", "ArrowRight"], ["wait", "500"], ["wait", "1500"]], viewport, allow: { percent: 0.0011, reason: "Chromium noise, measured in 20 separate sessions per side: the original differs from its own first run in 1 of 19 runs (5 pixels, 7 levels at most), the port in 0 of 19; original against port in the same run: 1 of 20" } },
  { name: "bars focused then cleared", steps: [["wait", "500"], ["focus", panel("Bars")], ["wait", "500"], ["press", "End"], ["wait", "500"], ["press", "Escape"], ["wait", "500"], ["wait", "1500"]], viewport, allow: { percent: 0.15, reason: "Chromium noise, measured in 20 separate sessions per side: the original differs from its own first run in 1 of 19 runs and the port in 1 of 19 (694 pixels in two gridline rows, 14 levels at most each); original against port in the same run: 0 of 20" } },
  { name: "area clicked", steps: [["wait", "500"], ["click", panel("Area")], ["wait", "1500"]], viewport },
  { name: "narrow viewport", steps: [], viewport: { width: 360, height: 900 } },
  { name: "line after a click and a hover elsewhere", steps: [["wait", "500"], ["click", panel("Line")], ["hover", panel("Bars")], ["wait", "1500"]], viewport, allow: { percent: 0.0005, reason: "Chromium noise, measured in 20 separate sessions per side: the original differs from its own first run in 6 of 19 runs and the port in 7 of 19 (2 pixels, 2 levels at most each)" } }
]

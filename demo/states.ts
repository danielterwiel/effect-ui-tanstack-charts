import type { DemoState } from "../scripts/screens/types.ts"

const viewport = { width: 640, height: 760 }
const panel = (name: string) => `[data-panel=${name}] svg`

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [], viewport },
  { name: "bars hovered", steps: [["wait", "500"], ["hover", panel("Bars")], ["wait", "1500"]], viewport },
  { name: "line hovered", steps: [["wait", "500"], ["hover", panel("Line")], ["wait", "1500"]], viewport },
  { name: "sparkline hovered", steps: [["wait", "500"], ["hover", panel("Sparkline")], ["wait", "1500"]], viewport },
  { name: "line focused by the keyboard", steps: [["wait", "500"], ["focus", panel("Line")], ["wait", "500"], ["press", "ArrowRight"], ["wait", "500"], ["press", "ArrowRight"], ["wait", "500"], ["wait", "1500"]], viewport },
  { name: "bars focused then cleared", steps: [["wait", "500"], ["focus", panel("Bars")], ["wait", "500"], ["press", "End"], ["wait", "500"], ["press", "Escape"], ["wait", "500"], ["wait", "1500"]], viewport },
  { name: "area clicked", steps: [["wait", "500"], ["click", panel("Area")], ["wait", "1500"]], viewport },
  { name: "narrow viewport", steps: [], viewport: { width: 360, height: 900 } },
  { name: "line after a click and a hover elsewhere", steps: [["wait", "500"], ["click", panel("Line")], ["hover", panel("Bars")], ["wait", "1500"]], viewport }
]

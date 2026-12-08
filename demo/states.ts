import type { DemoState } from "../scripts/screens/types.ts"

const viewport = { width: 640, height: 760 }
const panel = (name: string) => `[data-panel=${name}] svg`

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [], viewport },
  { name: "bars hovered", steps: [["hover", panel("Bars")], ["wait", "800"]], viewport },
  { name: "line hovered", steps: [["hover", panel("Line")], ["wait", "800"]], viewport },
  { name: "sparkline hovered", steps: [["hover", panel("Sparkline")], ["wait", "800"]], viewport },
  { name: "line focused by the keyboard", steps: [["focus", panel("Line")], ["press", "ArrowRight"], ["press", "ArrowRight"], ["wait", "800"]], viewport },
  { name: "bars focused then cleared", steps: [["focus", panel("Bars")], ["press", "End"], ["press", "Escape"], ["wait", "800"]], viewport },
  { name: "area clicked", steps: [["click", panel("Area")], ["wait", "800"]], viewport },
  { name: "narrow viewport", steps: [], viewport: { width: 360, height: 900 } },
  { name: "line after a click and a hover elsewhere", steps: [["click", panel("Line")], ["hover", panel("Bars")], ["wait", "800"]], viewport }
]

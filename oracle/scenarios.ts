import type { Json, OracleSuite, Probe, Scenario, Step } from "./kit/types.ts"
import { generatedIds, makeRows } from "./shared.ts"
import type { Kind } from "./shared.ts"

const call = (command: string, ...args: Array<Json>): Step => ({ type: "call", command, args })
const rows = (count: number, seed = 1) => makeRows(count, seed) as unknown as Json
const move = (x: number, y: number): Step => ({ type: "pointer", action: "move", by: { x, y } })
const key = (name: string): Step => ({ type: "key", key: name })
const svg = "svg"
const probes: ReadonlyArray<Probe> = [{ kind: "svg", selector: "svg", precision: 6 }]
const viewport = { width: 800, height: 600 }

const sizes: Readonly<Record<Kind, { height: number; width: number }>> = {
  spark: { height: 48, width: 160 },
  bar: { height: 240, width: 480 },
  line: { height: 300, width: 600 },
  area: { height: 120, width: 300 }
}

const kinds: ReadonlyArray<Kind> = ["spark", "bar", "line", "area"]

const firstRenders = kinds.flatMap((kind): ReadonlyArray<Scenario> =>
  [1, 2, 5, 12, 100].map((count) => ({
    name: `${kind} first render with ${count} row(s)`,
    subject: "chart",
    params: { kind, rows: rows(count, count), ...sizes[kind] },
    viewport,
    probes,
    steps: []
  }))
)

const hovers = kinds.map((kind): Scenario => ({
  name: `${kind} pointer moves across the plot`,
  subject: "chart",
  params: { kind, rows: rows(12), ...sizes[kind] },
  viewport,
  probes,
  steps: [move(20, 20), move(30, 5), move(40, 0), move(60, 0), move(80, 0), move(-200, 0), move(0, 40), move(300, 0), move(300, 0), move(-800, -800)]
}))

const keyboard = kinds.map((kind): Scenario => ({
  name: `${kind} keyboard navigation`,
  subject: "chart",
  params: { kind, rows: rows(8), ...sizes[kind] },
  viewport,
  probes,
  steps: [
    { type: "focus", target: svg },
    key("ArrowRight"),
    key("ArrowRight"),
    key("ArrowLeft"),
    key("ArrowDown"),
    key("ArrowUp"),
    key("Home"),
    key("End"),
    key("Enter"),
    key("Escape"),
    key("Tab")
  ]
}))

const clicks = kinds.map((kind): Scenario => ({
  name: `${kind} click selects and clears`,
  subject: "chart",
  params: { kind, rows: rows(9), ...sizes[kind] },
  viewport,
  probes,
  steps: [
    { type: "click", target: svg },
    move(40, 10),
    { type: "click", target: svg },
    { type: "focus", target: svg },
    key("Enter"),
    key("Escape"),
    { type: "blur" }
  ]
}))

const changes: ReadonlyArray<Scenario> = [
  ...kinds.map((kind): Scenario => ({
    name: `${kind} data changes`,
    subject: "chart",
    params: { kind, rows: rows(10), ...sizes[kind] },
    viewport,
    probes,
    steps: [call("setData", 20, 2), call("setData", 3, 5), call("setData", 1, 1), call("setData", 40, 7), call("setData", 0, 1), call("setData", 12, 3)]
  })),
  ...kinds.map((kind): Scenario => ({
    name: `${kind} height and width changes`,
    subject: "chart",
    params: { kind, rows: rows(10), ...sizes[kind] },
    viewport,
    probes,
    steps: [call("setHeight", 90), call("setHeight", 400), call("setWidth", 220), call("setWidth", 700), call("setHeight", 48), call("setWidth", 160)]
  })),
  {
    name: "kind switches keep the chart element",
    subject: "chart",
    params: { kind: "line", rows: rows(14), ...sizes.line },
    viewport,
    probes,
    steps: [call("setKind", "bar"), call("setKind", "spark"), call("setKind", "area"), call("setKind", "line")]
  },
  {
    name: "data change while the pointer rests on the plot",
    subject: "chart",
    params: { kind: "line", rows: rows(14), ...sizes.line },
    viewport,
    probes,
    steps: [move(120, 100), call("setData", 14, 4), call("setData", 6, 2), move(30, 0), call("setData", 30, 9)]
  },
  {
    name: "a parent render with every chart prop stable re-lays-out after a font change",
    subject: "chart",
    params: { kind: "line", rows: rows(14), ...sizes.line },
    viewport,
    probes,
    steps: [call("setFont", "monospace"), call("touch"), call("touch"), call("setFont", "serif"), call("touch")]
  },
  {
    name: "a caller's class at the mount, changed and taken away",
    subject: "chart",
    params: { kind: "line", rows: rows(14), ...sizes.line, extras: { className: "card" } },
    viewport,
    probes,
    steps: [call("setData", 6, 2), call("setExtras", { className: "card wide" }), call("setExtras", {}), call("setExtras", { className: "late" })]
  },
  {
    name: "a caller's style with bare numbers, vendor names and custom properties, changed and taken away",
    subject: "chart",
    params: { kind: "line", rows: rows(14), ...sizes.line, extras: { style: { gridRow: 2, columnCount: 3, scale: 2, WebkitLineClamp: 3, msFlex: 1, order: 0, marginTop: 4, "--n": 5 } } },
    viewport,
    probes: [{ kind: "svg", selector: ".ts-chart-host", precision: 6 }],
    steps: [call("setExtras", { style: { flexGrow: 2, top: 7, float: "left" } }), call("setExtras", {})]
  },
  {
    name: "description, tab index and id prefix given, changed and taken away",
    subject: "chart",
    params: { kind: "line", rows: rows(14), ...sizes.line, extras: { ariaDescription: "Fourteen days", tabIndex: 3, idPrefix: "mine" } },
    viewport,
    probes,
    steps: [call("setExtras", { ariaDescription: "Two weeks", tabIndex: -1, idPrefix: "yours" }), { type: "focus", target: svg }, key("ArrowRight"), call("setExtras", {})]
  },
  {
    name: "aspect ratio and initial width in place of a height",
    subject: "chart",
    params: { kind: "bar", rows: rows(8), width: 400, extras: { aspectRatio: 2, initialWidth: 300 } },
    viewport,
    probes,
    steps: [call("setExtras", { aspectRatio: 4 }), call("setWidth", 600), call("setExtras", { aspectRatio: 0 }), call("setExtras", {})]
  },
  {
    name: "viewport resize with a fluid frame",
    subject: "chart",
    params: { kind: "line", rows: rows(14), height: 240, width: "100%" },
    viewport,
    probes,
    steps: [{ type: "resize", width: 500, height: 600 }, { type: "resize", width: 900, height: 400 }, { type: "resize", width: 320, height: 600 }, move(100, 100)]
  },
  {
    name: "bar chart fluid frame at a narrow width",
    subject: "chart",
    params: { kind: "bar", rows: rows(8), height: 200, width: "100%" },
    viewport: { width: 240, height: 500 },
    probes,
    steps: [{ type: "resize", width: 1000, height: 500 }, { type: "resize", width: 240, height: 500 }]
  }
]

const generatedAlphabet = (kind: Kind): ReadonlyArray<Step> => [
  move(20, 20),
  move(60, 0),
  move(-80, 10),
  move(250, 0),
  move(-900, -900),
  { type: "click", target: svg },
  { type: "focus", target: svg },
  key("ArrowRight"),
  key("ArrowLeft"),
  key("Home"),
  key("End"),
  key("Enter"),
  key("Escape"),
  { type: "blur" },
  call("setData", 2, 3),
  call("setData", 12, 1),
  call("setData", 40, 5),
  call("setData", 0, 1),
  call("setHeight", 100),
  call("setHeight", 260),
  call("setWidth", 200),
  call("setWidth", 520),
  call("setKind", kind === "bar" ? "line" : "bar")
]

export const suite: OracleSuite = {
  scenarios: [...firstRenders, ...hovers, ...keyboard, ...clicks, ...changes],
  generated: (["spark", "bar", "line", "area"] as const).map((kind) => ({
    name: `generated sequences on a ${kind} chart`,
    subject: "chart",
    params: { kind, rows: rows(10), ...sizes[kind] },
    viewport,
    probes,
    alphabet: generatedAlphabet(kind),
    sequences: 30,
    maxLength: 9
  })),
  ignore: [],
  options: { includeClass: true, includeStyle: true, generatedIds }
}

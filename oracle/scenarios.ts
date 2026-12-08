import type { Json, OracleSuite, Step } from "./kit/types.ts"
import { generatedIds, makeRows } from "./shared.ts"

const call = (command: string, ...args: Array<Json>): Step => ({ type: "call", command, args })

const rows = (count: number, seed = 1) => makeRows(count, seed) as unknown as Json

export const suite: OracleSuite = {
  scenarios: [
    { name: "sparkline first render", subject: "chart", params: { kind: "spark", rows: rows(12), height: 48, width: 160 }, steps: [], probes: [{ kind: "svg", selector: "svg", precision: 6 }] },
    { name: "bar chart first render", subject: "chart", params: { kind: "bar", rows: rows(8), height: 240, width: 480 }, steps: [], probes: [{ kind: "svg", selector: "svg", precision: 6 }] },
    { name: "line chart first render", subject: "chart", params: { kind: "line", rows: rows(30, 3), height: 300, width: 600 }, steps: [], probes: [{ kind: "svg", selector: "svg", precision: 6 }] },
    { name: "area chart first render", subject: "chart", params: { kind: "area", rows: rows(5, 2), height: 120, width: 300 }, steps: [], probes: [{ kind: "svg", selector: "svg", precision: 6 }] }
  ],
  generated: [],
  ignore: [],
  options: { includeClass: true, includeStyle: true, generatedIds }
}

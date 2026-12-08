import { makeRows } from "../oracle/shared.ts"
import type { Kind, Row } from "../oracle/shared.ts"

export interface Panel {
  readonly kind: Kind
  readonly rows: ReadonlyArray<Row>
  readonly height: number
  readonly width: number
  readonly label: string
}

export const panels: ReadonlyArray<Panel> = [
  { kind: "spark", rows: makeRows(12), height: 48, width: 160, label: "Sparkline" },
  { kind: "bar", rows: makeRows(8), height: 240, width: 480, label: "Bars" },
  { kind: "line", rows: makeRows(30, 3), height: 240, width: 480, label: "Line" },
  { kind: "area", rows: makeRows(10, 2), height: 120, width: 300, label: "Area" }
]

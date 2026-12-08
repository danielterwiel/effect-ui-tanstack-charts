import { useMemo, useState } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Chart } from "@tanstack/charts/react"
import type { BenchCases } from "../scripts/bench/types.ts"
import { definitionOf, first, frames } from "./shared.ts"
import type { Row } from "../oracle/shared.ts"

let setRows: ((rows: ReadonlyArray<Row>) => void) | undefined

const Subject = () => {
  const [rows, set] = useState<ReadonlyArray<Row>>(first)
  setRows = set
  const definition = useMemo(() => definitionOf(rows), [rows])
  return <Chart definition={definition} height={300} ariaLabel="Chart" />
}

const mount = (root: HTMLElement): void => {
  flushSync(() => {
    createRoot(root).render(<Subject />)
  })
}

export const cases: BenchCases = {
  "first mount": mount,
  "200 data updates": async (root) => {
    mount(root)
    for (const rows of frames) {
      flushSync(() => setRows?.(rows))
      await Promise.resolve()
    }
    if (root.querySelector("svg path") === null) throw new Error("the chart is not drawn")
  }
}

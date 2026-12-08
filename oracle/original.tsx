import { useMemo, useState } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Chart } from "@tanstack/charts/react"
import type { Json, Subjects } from "./kit/types.ts"
import { buildDefinition, makeRows, pointOf } from "./shared.ts"
import type { ChartParams, Kind, Row } from "./shared.ts"

interface Handles {
  setRows: (rows: ReadonlyArray<Row>) => void
  setHeight: (height: number) => void
  setWidth: (width: number | string) => void
  setKind: (kind: Kind) => void
}

const Subject = ({ params, handles, callback }: { params: ChartParams; handles: Handles; callback: (name: string) => (...args: ReadonlyArray<unknown>) => void }) => {
  const [rows, setRows] = useState(params.rows)
  const [height, setHeight] = useState(params.height ?? 240)
  const [width, setWidth] = useState(params.width ?? 480)
  const [kind, setKind] = useState(params.kind)
  Object.assign(handles, { setRows, setHeight, setWidth, setKind })
  const definition = useMemo(() => buildDefinition(kind, rows), [kind, rows])
  const onFocusChange = useMemo(() => callback("onFocusChange"), [callback])
  const onSelect = useMemo(() => callback("onSelect"), [callback])
  return (
    <div data-testid="frame" style={{ width }}>
      <Chart
        definition={definition}
        height={height}
        ariaLabel="Chart"
        onFocusChange={(point) => onFocusChange(pointOf(point))}
        onSelect={(point) => onSelect(pointOf(point))}
      />
    </div>
  )
}

export const subjects: Subjects = {
  chart: ({ root, params, callback }) => {
    const handles = {} as Handles
    const reactRoot = createRoot(root)
    const given = params as unknown as ChartParams
    flushSync(() => {
      reactRoot.render(<Subject params={given} handles={handles} callback={callback} />)
    })
    const rowsOf = (count: Json, seed: Json) => makeRows(Number(count), Number(seed))
    return {
      commands: {
        setData: (count, seed) => flushSync(() => handles.setRows(rowsOf(count ?? 0, seed ?? 1))),
        setHeight: (height) => flushSync(() => handles.setHeight(Number(height))),
        setWidth: (width) => flushSync(() => handles.setWidth(width as number | string)),
        setKind: (kind) => flushSync(() => handles.setKind(String(kind) as Kind))
      },
      unmount: () => reactRoot.unmount()
    }
  }
}

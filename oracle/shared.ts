import { areaY, barY, defineChart, lineY } from "@tanstack/charts"
import type { DomChartDefinition } from "@tanstack/charts"
import { scaleBand } from "@tanstack/charts/scales/band"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { tooltip } from "@tanstack/charts/tooltip"

export interface Row {
  readonly day: number
  readonly value: number
  readonly label: string
}

export type Kind = "spark" | "bar" | "line" | "area"

export interface Extras {
  readonly className?: string
  readonly style?: Readonly<Record<string, number | string>>
  readonly ariaDescription?: string
  readonly aspectRatio?: number
  readonly initialWidth?: number
  readonly tabIndex?: number
  readonly idPrefix?: string
}

export const sizeOf = (height: number, extras: Extras) => (extras.aspectRatio === undefined ? { height } : {})

export interface ChartParams {
  readonly extras?: Extras
  readonly kind: Kind
  readonly rows: ReadonlyArray<Row>
  readonly height?: number
  readonly width?: number | string
}

export const makeRows = (count: number, seed = 1): Array<Row> =>
  Array.from({ length: count }, (_, day) => ({
    day,
    value: Math.round(50 + 40 * Math.sin((day + seed) * 0.7) + ((day * seed * 7) % 13)),
    label: `d${day}`
  }))

const extent = (rows: ReadonlyArray<Row>): [number, number] => {
  const values = rows.map((row) => row.value)
  return rows.length === 0 ? [0, 1] : [Math.min(...values), Math.max(...values)]
}

const format = (point: { readonly datum: unknown }): string => {
  const row = point.datum as Row
  return `${row.label}: ${row.value}`
}

export const buildDefinition = (kind: Kind, rows: ReadonlyArray<Row>): DomChartDefinition<Row, any, any> => {
  const [min, max] = extent(rows)
  const days: [number, number] = [0, Math.max(rows.length - 1, 1)]
  switch (kind) {
    case "spark":
      return (defineChart({
        marks: [areaY(rows, { x: "day", y: "value", fillOpacity: 0.2 }), lineY(rows, { x: "day", y: "value" })],
        scales: { x: { scale: scaleLinear().domain(days) }, y: { scale: scaleLinear().domain([min, max]) } },
        guides: false,
        margin: 0,
        tooltip: { use: tooltip, format }
      }) as never)
    case "bar":
      return (defineChart({
        marks: [barY(rows, { x: "label", y: "value" })],
        scales: {
          x: { scale: () => scaleBand().padding(0.25) },
          y: { scale: scaleLinear().domain([0, max]), nice: true, grid: true, axis: { ticks: { format: (value) => `${value}` } } }
        },
        tooltip: { use: tooltip, format }
      }) as never)
    case "line":
      return (defineChart({
        marks: [lineY(rows, { x: "day", y: "value" })],
        scales: { x: { scale: scaleLinear().domain(days), nice: true }, y: { scale: scaleLinear().domain([min, max]), nice: true, grid: true } },
        tooltip: { use: tooltip, format }
      }) as never)
    case "area":
      return (defineChart({
        marks: [areaY(rows, { x: "day", y: "value", fillOpacity: 0.4 })],
        scales: { x: { scale: scaleLinear().domain(days) }, y: { scale: scaleLinear().domain([0, max]), nice: true } },
        guides: false,
        margin: 0
      }) as never)
  }
}

export const generatedIds = ["ts-chart-[a-zA-Z0-9_-]*r[0-9a-z]+(?=[-\"\\s)#]|$)"]

export const pointOf = (point: unknown): unknown => {
  if (point === null || point === undefined) return null
  const { datum, xValue, yValue } = point as { datum: unknown; xValue: unknown; yValue: unknown }
  return { datum, xValue: String(xValue), yValue: String(yValue) }
}

export const widthStyle = (width: number | string): string => (typeof width === "number" ? `${width}px` : width)

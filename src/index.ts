import { Effect, Equal, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountChart } from "@tanstack/charts/dom"
import type {
  ChartHostOptions,
  ChartPoint,
  ChartRenderContext,
  ChartSvgRenderer,
  ChartTextMeasurer,
  ChartValue,
  DomChartDefinition
} from "@tanstack/charts"

export { areaY, barY, defineChart, lineY } from "@tanstack/charts"
export { scaleBand } from "@tanstack/charts/scales/band"
export { scaleLinear } from "@tanstack/charts/scales/linear"
export { tooltip } from "@tanstack/charts/tooltip"

export type StyleValue = string | number | undefined

export interface ChartCommonProps<TDatum = unknown, TXValue extends ChartValue = ChartValue, TYValue extends ChartValue = ChartValue> {
  ariaLabel: string
  ariaDescription?: string
  height?: number
  aspectRatio?: number
  width?: number
  initialWidth?: number
  className?: string
  style?: Readonly<Record<string, StyleValue>>
  tabIndex?: number
  idPrefix?: string
  renderSvg?: ChartSvgRenderer<NoInfer<TDatum>, NoInfer<TXValue>, NoInfer<TYValue>>
  measureText?: ChartTextMeasurer
  onFocusChange?: (point: ChartPoint<TDatum, TXValue, TYValue> | null) => void
  onFocusGroupChange?: (points: readonly ChartPoint<TDatum, TXValue, TYValue>[]) => void
  onSelect?: (point: ChartPoint<TDatum, TXValue, TYValue> | null) => void
  onRender?: (context: ChartRenderContext<TDatum, TXValue, TYValue>) => void
  revision?: number
}

export type ChartProps<TDatum = unknown, TXValue extends ChartValue = ChartValue, TYValue extends ChartValue = ChartValue> =
  ChartCommonProps<TDatum, TXValue, TYValue> & { definition: DomChartDefinition<TDatum, TXValue, TYValue> }

type AnyProps = ChartProps<any, any, any>

// SAFETY: Effect UI does not validate props at run time, so the schema only carries the type
const Props = Schema.Any as unknown as Schema.Codec<AnyProps>

const unitless = new Set(
  "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" ")
)

const cssText = (style: Readonly<Record<string, StyleValue>>): string | undefined => {
  const scratch = document.createElement("div").style
  for (const [name, value] of Object.entries(style)) {
    if (value === undefined) continue
    if (name.startsWith("--")) scratch.setProperty(name, String(value))
    else (scratch as unknown as Record<string, string>)[name === "float" ? "cssFloat" : name] = typeof value === "number" && value !== 0 && !unitless.has(name) ? `${value}px` : String(value).trim()
  }
  return scratch.cssText || undefined
}

const Surface = Mount.make(
  "ChartSurface",
  { args: { props: Schema.Any, idPrefix: Schema.String } },
  (node: unknown, args, changed) =>
    Effect.gen(function*() {
      const options = (next: typeof args): ChartHostOptions<any, any, any> => {
        const { className: _className, style: _style, revision: _revision, ...rest } = next.props as AnyProps
        return { ...rest, idPrefix: (next.props as AnyProps).idPrefix ?? next.idPrefix } as ChartHostOptions<any, any, any>
      }
      const host = yield* Effect.acquireRelease(
        Effect.sync(() => mountChart(node as HTMLElement, options(args))),
        (mounted) => Effect.sync(() => mounted.destroy())
      )
      yield* Stream.runForEach(Stream.drop(changed, 1), (next) => Effect.sync(() => host.update(options(next))))
      return Component.noop
    })
)

const keepByReference = (props: AnyProps): void => {
  Equal.byReferenceUnsafe(props.definition)
}

const ChartComponent = Html.component({
  name: "Chart",
  props: Props,
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: ($) => {
    keepByReference($.props)
    return $.set(null)
  },
  onPropsChange: (props) => {
    keepByReference(props)
    return undefined
  },
  update: ($) => $.model,
  view: (h) => {
    const { width, height, aspectRatio, className, style } = h.props
    const ratio = typeof aspectRatio === "number" && Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : undefined
    const host = cssText({
      position: "relative",
      width: width === undefined ? "100%" : width,
      height: height ?? (ratio ? undefined : 320),
      aspectRatio: height === undefined && ratio !== undefined ? String(ratio) : undefined,
      ...style
    })
    return h.div.class("ts-chart-host", className).attr("style", host).children(
      h.div
        .class("ts-chart-surface")
        .attr("style", "width: 100%; height: 100%;")
        .onMount(Surface({ props: h.props, idPrefix: `ts-chart-${h.id("chart").replaceAll(/[^a-zA-Z0-9_-]/g, "")}` }))
    )
  }
})

interface ChartCall {
  <Msg, TDatum, TXValue extends ChartValue = ChartValue, TYValue extends ChartValue = ChartValue>(
    h: Html.H<Msg>,
    options: { readonly key?: string; readonly props: ChartProps<TDatum, TXValue, TYValue> }
  ): View.Child<Msg>
}

export const Chart = ChartComponent as ChartCall & typeof ChartComponent

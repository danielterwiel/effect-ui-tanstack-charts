import { Component } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import type { ChartPoint, ChartRenderContext, ChartSvgRenderer, ChartTextMeasurer, ChartValue, DomChartDefinition } from "@tanstack/charts";
export { areaY, barY, defineChart, lineY } from "@tanstack/charts";
export { scaleBand } from "@tanstack/charts/scales/band";
export { scaleLinear } from "@tanstack/charts/scales/linear";
export { tooltip } from "@tanstack/charts/tooltip";
export type StyleValue = string | number | undefined;
export interface ChartCommonProps<TDatum = unknown, TXValue extends ChartValue = ChartValue, TYValue extends ChartValue = ChartValue> {
    ariaLabel: string;
    ariaDescription?: string;
    height?: number;
    aspectRatio?: number;
    width?: number;
    initialWidth?: number;
    className?: string;
    style?: Readonly<Record<string, StyleValue>>;
    tabIndex?: number;
    idPrefix?: string;
    renderSvg?: ChartSvgRenderer<NoInfer<TDatum>, NoInfer<TXValue>, NoInfer<TYValue>>;
    measureText?: ChartTextMeasurer;
    onFocusChange?: (point: ChartPoint<TDatum, TXValue, TYValue> | null) => void;
    onFocusGroupChange?: (points: readonly ChartPoint<TDatum, TXValue, TYValue>[]) => void;
    onSelect?: (point: ChartPoint<TDatum, TXValue, TYValue> | null) => void;
    onRender?: (context: ChartRenderContext<TDatum, TXValue, TYValue>) => void;
    revision?: number;
}
export type ChartProps<TDatum = unknown, TXValue extends ChartValue = ChartValue, TYValue extends ChartValue = ChartValue> = ChartCommonProps<TDatum, TXValue, TYValue> & {
    definition: DomChartDefinition<TDatum, TXValue, TYValue>;
};
type AnyProps = ChartProps<any, any, any>;
declare const ChartComponent: Component.Component<"Chart", AnyProps, null, never, never, never, Html.Elements, {}, never>;
interface ChartCall {
    <Msg, TDatum, TXValue extends ChartValue = ChartValue, TYValue extends ChartValue = ChartValue>(h: Html.H<Msg>, options: {
        readonly key?: string;
        readonly props: ChartProps<TDatum, TXValue, TYValue>;
    }): View.Child<Msg>;
}
export declare const Chart: ChartCall & typeof ChartComponent;

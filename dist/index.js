import { Effect, Equal, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { mountChart } from "@tanstack/charts/dom";
import { areaY, barY, defineChart, lineY } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
// src/index.ts
var Props = Schema.Any;
var unitless = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
var cssText = (style) => {
	const scratch = document.createElement("div").style;
	for (const [name, value] of Object.entries(style)) {
		if (value === void 0) continue;
		if (name.startsWith("--")) scratch.setProperty(name, String(value));
		else scratch[name === "float" ? "cssFloat" : name] = typeof value === "number" && value !== 0 && !unitless.has(name) ? `${value}px` : String(value).trim();
	}
	return scratch.cssText || void 0;
};
var Surface = Mount.make("ChartSurface", { args: {
	props: Schema.Any,
	idPrefix: Schema.String
} }, (node, args, changed) => Effect.gen(function* () {
	const options = (next) => {
		const { className: _className, style: _style, revision: _revision, ...rest } = next.props;
		return {
			...rest,
			idPrefix: next.props.idPrefix ?? next.idPrefix
		};
	};
	const host = yield* Effect.acquireRelease(Effect.sync(() => mountChart(node, options(args))), (mounted) => Effect.sync(() => mounted.destroy()));
	yield* Stream.runForEach(Stream.drop(changed, 1), (next) => Effect.sync(() => host.update(options(next))));
	return Component.noop;
}));
var keepByReference = (props) => {
	Equal.byReferenceUnsafe(props.definition);
};
var Chart = Html.component({
	name: "Chart",
	props: Props,
	model: Schema.Null,
	message: Schema.Never
}).make({
	init: ($) => {
		keepByReference($.props);
		return $.set(null);
	},
	onPropsChange: (props) => {
		keepByReference(props);
	},
	update: ($) => $.model,
	view: (h) => {
		const { width, height, aspectRatio, className, style } = h.props;
		const ratio = typeof aspectRatio === "number" && Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : void 0;
		const host = cssText({
			position: "relative",
			width: width === void 0 ? "100%" : width,
			height: height ?? (ratio ? void 0 : 320),
			aspectRatio: height === void 0 && ratio !== void 0 ? String(ratio) : void 0,
			...style
		});
		return h.div.class("ts-chart-host", className).attr("style", host).children(h.div.class("ts-chart-surface").attr("style", "width: 100%; height: 100%;").onMount(Surface({
			props: h.props,
			idPrefix: `ts-chart-${h.id("chart").replaceAll(/[^a-zA-Z0-9_-]/g, "")}`
		})));
	}
});
export { Chart, areaY, barY, defineChart, lineY, scaleBand, scaleLinear, tooltip };

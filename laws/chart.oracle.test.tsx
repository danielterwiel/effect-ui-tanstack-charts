import { differs, oracleProperty, pass } from "@tanstack/oracles"
import { act, cleanup, render } from "@testing-library/react"
import fc from "fast-check"
import { areaY, defineChart, dot } from "@tanstack/charts"
import { renderChartSvgWithResources } from "@tanstack/charts/svg/resources"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { Chart } from "../src/index.ts"
import { observeOrThrown } from "./support.ts"

interface Frame {
  readonly height: number | undefined
  readonly aspectRatio: number | undefined
  readonly className: string | undefined
  readonly rows: number
  readonly tabIndex: number | undefined
  readonly style: keyof typeof styles | undefined
}

interface History {
  readonly width: number | undefined
  readonly frames: ReadonlyArray<Frame>
}

interface Shown {
  readonly className: string | null
  readonly position: string
  readonly width: string
  readonly height: string
  readonly aspectRatio: string
  readonly viewBox: string | null
  readonly dots: number
  readonly tabIndex: string | null
  readonly svgClass: string | null
  readonly marginTop: string
  readonly opacity: string
  readonly zIndex: string
  readonly accent: string
}

const styles = {
  margin: { marginTop: 8 },
  opacity: { opacity: 0.5 },
  layer: { zIndex: 3 },
  accent: { "--accent": "red" },
  tall: { height: 77 },
  mixed: { marginTop: 4, opacity: 0.25, "--accent": "blue" },
  hole: { marginTop: undefined, opacity: undefined },
  count: { "--accent": 3 }
} as const satisfies Record<string, Readonly<Record<string, number | string | undefined>>>

const styleOf = (key: keyof typeof styles | undefined): Readonly<Record<string, number | string | undefined>> | undefined =>
  key === undefined ? undefined : styles[key]

const frame = fc.record({
  height: fc.option(fc.constantFrom(60, 120, 260, 400), { nil: undefined }),
  aspectRatio: fc.option(fc.constantFrom(0, -2, 0.5, 1.6, 2, 4, Number.NaN, Number.POSITIVE_INFINITY), { nil: undefined }),
  className: fc.option(fc.constantFrom("a", "a b", "wide"), { nil: undefined }),
  rows: fc.integer({ min: 1, max: 12 }),
  tabIndex: fc.option(fc.constantFrom(-1, 0, 3), { nil: undefined }),
  style: fc.option(fc.constantFrom<keyof typeof styles>("margin", "opacity", "layer", "accent", "tall", "mixed", "hole", "count"), { nil: undefined })
})

const validRatio = (ratio: number | undefined): ratio is number => ratio !== undefined && Number.isFinite(ratio) && ratio > 0

const expectedShown = (given: number | undefined, input: Frame): Shown => {
  const ratio = validRatio(input.aspectRatio) ? input.aspectRatio : undefined
  const width = given ?? 640
  const height = input.height ?? (ratio === undefined ? 320 : width / ratio)
  return {
    className: input.className === undefined ? "ts-chart-host" : `ts-chart-host ${input.className}`,
    position: "relative",
    width: given === undefined ? "100%" : `${given}px`,
    height:
      styleOf(input.style)?.height !== undefined
        ? `${styleOf(input.style)?.height}px`
        : input.height !== undefined
          ? `${input.height}px`
          : ratio === undefined
            ? "320px"
            : "",
    aspectRatio: input.height === undefined && ratio !== undefined ? `${ratio} / 1` : "",
    viewBox: `0 0 ${width} ${height}`,
    dots: input.rows,
    tabIndex: String(input.tabIndex ?? 0),
    svgClass: input.className === undefined ? "ts-chart" : `ts-chart ${input.className}`,
    marginTop: styleOf(input.style)?.marginTop === undefined ? "" : `${styleOf(input.style)?.marginTop}px`,
    opacity: String(styleOf(input.style)?.opacity ?? ""),
    zIndex: String(styleOf(input.style)?.zIndex ?? ""),
    accent: String(styleOf(input.style)?.["--accent"] ?? "")
  }
}

const definitionOf = (rows: number) =>
  defineChart({
    marks: [dot(Array.from({ length: rows }, (_, index) => ({ x: index, y: (index * 7) % 5 })), { x: "x", y: "y" })],
    scales: { x: { scale: scaleLinear().domain([0, 12]) }, y: { scale: scaleLinear().domain([0, 5]) } }
  })

const definitions = new Map<number, ReturnType<typeof definitionOf>>()
const definitionFor = (rows: number) => {
  const known = definitions.get(rows)
  if (known !== undefined) return known
  const made = definitionOf(rows)
  definitions.set(rows, made)
  return made
}

const props = (given: number | undefined, input: Frame) => ({
  definition: definitionFor(input.rows),
  ariaLabel: "Law",
  ...(given === undefined ? {} : { width: given }),
  ...(input.height === undefined ? {} : { height: input.height }),
  ...(input.aspectRatio === undefined ? {} : { aspectRatio: input.aspectRatio }),
  ...(input.className === undefined ? {} : { className: input.className }),
  ...(input.tabIndex === undefined ? {} : { tabIndex: input.tabIndex }),
  ...(input.style === undefined ? {} : { style: styles[input.style] })
})

const read = (container: HTMLElement): Shown => {
  const host = container.querySelector<HTMLElement>(".ts-chart-host")
  const svg = container.querySelector("svg")
  return {
    className: host?.getAttribute("class") ?? null,
    position: host?.style.position ?? "",
    width: host?.style.width ?? "",
    height: host?.style.height ?? "",
    aspectRatio: host?.style.aspectRatio ?? "",
    viewBox: svg?.getAttribute("viewBox") ?? null,
    dots: svg?.querySelectorAll("circle[data-ts-key]").length ?? 0,
    tabIndex: svg?.getAttribute("tabindex") ?? null,
    svgClass: svg?.getAttribute("class") ?? null,
    marginTop: host?.style.marginTop ?? "",
    opacity: host?.style.opacity ?? "",
    zIndex: host?.style.zIndex ?? "",
    accent: host?.style.getPropertyValue("--accent") ?? ""
  }
}

oracleProperty<History, ReadonlyArray<Shown>>({
  id: "chart.layout",
  law: {
    statement:
      "After every change of props, the host element carries its class name and the inline layout of the original (width 100% or the given width, the given height or 320 px unless a valid aspect ratio stands for it, and the aspect ratio only without a height), and the chart inside it is one SVG of the matching size with one dot per data row.",
    authority: "The host element of Chart in @tanstack/charts/react 1.5.0 (RendererChart.tsx) and the size resolution of createChartRendererAdapter.",
    limits: "Covers the host style and class, the SVG size of the first frame, the dot count and the tab index; later sizes are the core's measured state (jsdom has no layout), checked by chart.size; not the shape of marks, the tooltip or pointer interaction."
  },
  owns: ["src/index.ts"],
  histories: {
    arbitrary: fc.record({ width: fc.option(fc.constantFrom(200, 320, 480, 640, 900), { nil: undefined }), frames: fc.array(frame, { minLength: 1, maxLength: 5 }) }),
    runs: 40,
    fixedSeeds: [1, 2],
    fixed: [
      {
        name: "a size change and a data change",
        history: {
          width: 480,
          frames: [
            { height: 260, aspectRatio: undefined, className: undefined, rows: 3, tabIndex: undefined, style: "mixed" },
            { height: 120, aspectRatio: undefined, className: "a b", rows: 8, tabIndex: 3, style: "tall" }
          ]
        }
      },
      {
        name: "an invalid and then a valid aspect ratio",
        history: {
          width: 480,
          frames: [
            { height: undefined, aspectRatio: 0, className: undefined, rows: 2, tabIndex: undefined, style: undefined },
            { height: undefined, aspectRatio: 2, className: "wide", rows: 2, tabIndex: -1, style: "layer" }
          ]
        }
      }
    ]
  },
  model: (plan) => plan.frames.map((input, index) => ({ ...expectedShown(plan.width, input), viewBox: index === 0 ? expectedShown(plan.width, input).viewBox : null })),
  driver: (plan, observe) => {
    const first = plan.frames[0]
    if (first === undefined) return
    const view = (input: Frame) => <Chart {...props(plan.width, input)} />
    let rendered: ReturnType<typeof render> | undefined
    const shown: Array<Shown> = []
    observeOrThrown(observe, "frames", () => {
      plan.frames.forEach((input) => {
        act(() => {
          if (rendered === undefined) rendered = render(view(input))
          else rendered.rerender(view(input))
        })
        shown.push({ ...read(rendered!.container), viewBox: shown.length === 0 ? read(rendered!.container).viewBox : null })
      })
      return shown
    })
    cleanup()
  },
  check: (_plan, observations, expected) => differs("frames", "host layout and SVG size follow the props", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "the width ignored",
      law: "host layout and SVG size follow the props",
      history: { fixed: "a size change and a data change" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: (each.value as Array<Shown>).map((entry) => ({ ...entry, width: "100%" })) }))
    }
  ]
})

oracleProperty<{ readonly rows: number; readonly changes: number }, { readonly drawn: number; readonly after: number; readonly balance: number }>({
  id: "chart.unmount",
  law: {
    statement: "After the chart is removed, its container holds no SVG and no element, and every listener the chart added to the document or the window has been removed.",
    authority: "The cleanup of Chart in @tanstack/charts/react 1.5.0 (adapter.destroy in a layout effect cleanup).",
    limits: "Covers elements and document and window listeners; not timers or observers the core keeps on elements it removes."
  },
  owns: ["src/index.ts"],
  histories: {
    arbitrary: fc.record({ rows: fc.integer({ min: 1, max: 6 }), changes: fc.integer({ min: 0, max: 3 }) }),
    runs: 15,
    fixedSeeds: [1],
    fixed: [{ name: "two changes", history: { rows: 3, changes: 2 } }]
  },
  model: () => ({ drawn: 1, after: 0, balance: 0 }),
  driver: (plan, observe) => {
    const net = new Map<string, number>()
    const note = (kind: "add" | "remove") => (target: string) => (type: string) => {
      const name = `${target}:${type}`
      net.set(name, (net.get(name) ?? 0) + (kind === "add" ? 1 : -1))
    }
    const spies = (["document", "window"] as const).flatMap((target) => {
      const subject = target === "document" ? document : window
      const add = subject.addEventListener.bind(subject)
      const remove = subject.removeEventListener.bind(subject)
      subject.addEventListener = ((type: string, ...rest: Array<unknown>) => {
        note("add")(target)(type)
        return (add as (...args: Array<unknown>) => void)(type, ...rest)
      }) as typeof subject.addEventListener
      subject.removeEventListener = ((type: string, ...rest: Array<unknown>) => {
        note("remove")(target)(type)
        return (remove as (...args: Array<unknown>) => void)(type, ...rest)
      }) as typeof subject.removeEventListener
      return [() => {
        subject.addEventListener = add
        subject.removeEventListener = remove
      }]
    })
    try {
      observeOrThrown(observe, "lifecycle", () => {
        const view = (rows: number) => <Chart definition={definitionFor(rows)} ariaLabel="Law" width={320} height={120} />
        let rendered: ReturnType<typeof render> | undefined
        act(() => {
          rendered = render(view(plan.rows))
        })
        const container = rendered!.container
        const drawn = container.querySelectorAll("svg").length
        for (let step = 0; step < plan.changes; step += 1) {
          act(() => rendered!.rerender(view(plan.rows + step + 1)))
        }
        act(() => rendered!.unmount())
        return {
          drawn,
          after: container.querySelectorAll("svg").length + container.children.length,
          balance: [...net.values()].reduce((sum, value) => sum + Math.abs(value), 0)
        }
      })
    } finally {
      spies.forEach((restore) => restore())
    }
  },
  check: (_plan, observations, expected) => differs("lifecycle", "removal leaves nothing behind", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "a leftover SVG",
      law: "removal leaves nothing behind",
      history: { fixed: "two changes" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: { ...(each.value as object), after: 1 } }))
    }
  ]
})

interface Sizing {
  readonly width: number | undefined
  readonly height: number | undefined
  readonly aspectRatio: number | undefined
  readonly rows: ReadonlyArray<number>
}

oracleProperty<Sizing, ReadonlyArray<string | null>>({
  id: "chart.size",
  law: {
    statement:
      "For a fixed width, height and aspect ratio, every data change leaves the SVG at the size the original resolves: the given width or 640, and the given height, else the width divided by a valid aspect ratio, else 320.",
    authority: "resolveChartAdapterLayout of @tanstack/charts and the props Chart of @tanstack/charts/react passes to it.",
    limits: "Fixed sizing per history; a size change after the first draw is the core's measured state, which jsdom does not have."
  },
  owns: ["src/index.ts"],
  histories: {
    arbitrary: fc.record({
      width: fc.option(fc.constantFrom(200, 320, 480, 640, 900), { nil: undefined }),
      height: fc.option(fc.constantFrom(60, 120, 260, 400), { nil: undefined }),
      aspectRatio: fc.option(fc.constantFrom(0, -2, 0.5, 1.6, 2, 4, Number.NaN, Number.POSITIVE_INFINITY), { nil: undefined }),
      rows: fc.array(fc.integer({ min: 1, max: 12 }), { minLength: 1, maxLength: 4 })
    }),
    runs: 40,
    fixedSeeds: [1],
    fixed: [{ name: "a ratio and two data sets", history: { width: 900, height: undefined, aspectRatio: 1.6, rows: [3, 7] } }]
  },
  model: (plan) => {
    const ratio = validRatio(plan.aspectRatio) ? plan.aspectRatio : undefined
    const width = plan.width ?? 640
    const height = plan.height ?? (ratio === undefined ? 320 : width / ratio)
    return plan.rows.map(() => `0 0 ${width} ${height}`)
  },
  driver: (plan, observe) => {
    observeOrThrown(observe, "sizes", () => {
      const view = (rows: number) => (
        <Chart
          definition={definitionFor(rows)}
          ariaLabel="Law"
          {...(plan.width === undefined ? {} : { width: plan.width })}
          {...(plan.height === undefined ? {} : { height: plan.height })}
          {...(plan.aspectRatio === undefined ? {} : { aspectRatio: plan.aspectRatio })}
        />
      )
      let rendered: ReturnType<typeof render> | undefined
      const sizes: Array<string | null> = []
      plan.rows.forEach((rows) => {
        act(() => {
          if (rendered === undefined) rendered = render(view(rows))
          else rendered.rerender(view(rows))
        })
        sizes.push(rendered!.container.querySelector("svg")?.getAttribute("viewBox") ?? null)
      })
      cleanup()
      return sizes
    })
  },
  check: (_plan, observations, expected) => differs("sizes", "the SVG keeps the resolved size", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "a square SVG",
      law: "the SVG keeps the resolved size",
      history: { fixed: "a ratio and two data sets" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: (each.value as Array<string>).map(() => "0 0 100 100") }))
    }
  ]
})

interface Redraw {
  readonly copies: number
  readonly sameDefinition: boolean
}

oracleProperty<Redraw, { readonly drawn: number; readonly svgs: number }>({
  id: "chart.redraw",
  law: {
    statement:
      "A new definition object is drawn again even when every field of it equals the old one's, and the same definition object given again is not drawn again: the SVG is serialized once for the first definition and once more for each new definition object.",
    authority: "RendererChart.tsx of @tanstack/charts/react calls adapter.update with the definition it was given, and the host redraws when the definition's identity changed.",
    limits: "Counts calls of a stable renderSvg; not what is drawn."
  },
  owns: ["src/index.ts"],
  histories: {
    arbitrary: fc.record({ copies: fc.integer({ min: 0, max: 4 }), sameDefinition: fc.boolean() }),
    runs: 20,
    fixedSeeds: [1],
    fixed: [{ name: "three copies", history: { copies: 3, sameDefinition: false } }]
  },
  model: (plan) => ({ drawn: plan.sameDefinition ? 1 : 1 + plan.copies, svgs: 1 }),
  driver: (plan, observe) => {
    observeOrThrown(observe, "redraw", () => {
      const base = definitionFor(5)
      let drawn = 0
      const renderSvg = (...args: Parameters<typeof renderChartSvgWithResources>) => {
        drawn += 1
        return renderChartSvgWithResources(...args)
      }
      const view = (definition: typeof base) => <Chart definition={definition} renderSvg={renderSvg as never} ariaLabel="Law" width={320} height={120} />
      let rendered: ReturnType<typeof render> | undefined
      act(() => {
        rendered = render(view(base))
      })
      for (let copy = 0; copy < plan.copies; copy += 1) {
        const next = plan.sameDefinition ? base : { ...base }
        act(() => rendered!.rerender(view(next)))
      }
      const result = { drawn, svgs: rendered!.container.querySelectorAll("svg").length }
      cleanup()
      return result
    })
  },
  check: (_plan, observations, expected) => differs("redraw", "a new definition object is drawn again", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "one draw only",
      law: "a new definition object is drawn again",
      history: { fixed: "three copies" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: { ...(each.value as object), drawn: 1 } }))
    }
  ]
})

interface Ids {
  readonly prefix: string | undefined
}

oracleProperty<Ids, { readonly startsWithPrefix: boolean; readonly siblingsDiffer: boolean }>({
  id: "chart.ids",
  law: {
    statement: "The ids of the SVG resources start with the id prefix the caller gave, or with ts-chart- when none was given, and two charts without a prefix get different ids.",
    authority: "The idPrefix that RendererChartImplementation passes on, `ts-chart-<generated id>` by default.",
    limits: "Covers gradient ids made by renderChartSvgWithResources."
  },
  owns: ["src/index.ts"],
  histories: {
    arbitrary: fc.record({ prefix: fc.option(fc.constantFrom("mine", "x-1"), { nil: undefined }) }),
    runs: 8,
    fixedSeeds: [1],
    fixed: [{ name: "default", history: { prefix: undefined } }]
  },
  model: (plan) => ({ startsWithPrefix: true, siblingsDiffer: plan.prefix === undefined ? true : false }),
  driver: (plan, observe) => {
    observeOrThrown(observe, "ids", () => {
      const gradient = defineChart({
        marks: [areaY([1, 3, 2], { fill: "url(#fill)" })],
        scales: { x: { scale: scaleLinear().domain([0, 2]) }, y: { scale: scaleLinear().domain([0, 3]) } },
        gradients: [{ id: "fill", stops: [{ offset: 0, color: "red" }, { offset: 1, color: "blue" }] }]
      })
      const view = (
        <div>
          <Chart definition={gradient} renderSvg={renderChartSvgWithResources as never} ariaLabel="One" width={200} height={100} {...(plan.prefix === undefined ? {} : { idPrefix: plan.prefix })} />
          <Chart definition={gradient} renderSvg={renderChartSvgWithResources as never} ariaLabel="Two" width={200} height={100} {...(plan.prefix === undefined ? {} : { idPrefix: plan.prefix })} />
        </div>
      )
      let rendered: ReturnType<typeof render> | undefined
      act(() => {
        rendered = render(view)
      })
      const ids = [...rendered!.container.querySelectorAll("linearGradient")].map((element) => element.id)
      const expectedStart = plan.prefix ?? "ts-chart-"
      const result = { startsWithPrefix: ids.length === 2 && ids.every((id) => id.startsWith(expectedStart)), siblingsDiffer: new Set(ids).size === 2 }
      cleanup()
      return result
    })
  },
  check: (_plan, observations, expected) => differs("ids", "ids follow the prefix", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "no prefix at all",
      law: "ids follow the prefix",
      history: { fixed: "default" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: { ...(each.value as object), startsWithPrefix: false } }))
    }
  ]
})

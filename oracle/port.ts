import { Effect, Exit, Schema, Scope } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Chart } from "../src/index.ts"
import type { Json, Subjects } from "./kit/types.ts"
import { buildDefinition, makeRows, pointOf, sizeOf, widthStyle } from "./shared.ts"
import type { ChartParams, Extras, Kind, Row } from "./shared.ts"

const Message = UiSchema.TaggedEnum({
  SetRows: { rows: Schema.Any },
  SetHeight: { height: Schema.Number },
  SetWidth: { width: Schema.Union([Schema.Number, Schema.String]) },
  SetKind: { kind: Schema.String },
  SetExtras: { extras: Schema.Any },
  Touch: {}
})

type Callback = (name: string) => (...args: ReadonlyArray<unknown>) => void

const handlers = new WeakMap<object, { onFocusChange: (point: unknown) => void; onSelect: (point: unknown) => void }>()

const handlersOf = (callback: Callback) => {
  const known = handlers.get(callback)
  if (known !== undefined) return known
  const made = { onFocusChange: (point: unknown) => callback("onFocusChange")(pointOf(point)), onSelect: (point: unknown) => callback("onSelect")(pointOf(point)) }
  handlers.set(callback, made)
  return made
}

const Subject = Html.component({
  name: "OracleChart",
  props: Schema.Struct({ params: Schema.Any, callback: Schema.Any }),
  model: Schema.Struct({ rows: Schema.Any, height: Schema.Number, width: Schema.Union([Schema.Number, Schema.String]), kind: Schema.String, definition: Schema.Any, extras: Schema.Any, touches: Schema.Number }),
  message: Message
}).make({
  init: ($) => {
    const params = $.props.params as ChartParams
    return $.set({
      rows: params.rows,
      height: params.height ?? 240,
      width: params.width ?? 480,
      kind: params.kind,
      definition: buildDefinition(params.kind, params.rows),
      extras: params.extras ?? {},
      touches: 0
    })
  },
  update: {
    SetRows: ($, { rows }) => $.evolve({ rows, definition: buildDefinition($.model.kind as Kind, rows as ReadonlyArray<Row>) }),
    SetHeight: ($, { height }) => $.evolve({ height }),
    SetWidth: ($, { width }) => $.evolve({ width }),
    SetExtras: ($, { extras }) => $.evolve({ extras }),
    Touch: ($) => $.evolve({ touches: (count) => count + 1 }),
    SetKind: ($, { kind }) => $.evolve({ kind, definition: buildDefinition(kind as Kind, $.model.rows as ReadonlyArray<Row>) })
  },
  view: (h, model) => {
    const callback = h.props.callback as Callback
    return h.div.attr("data-testid", "frame").attr("data-touches", String(model.touches)).style({ width: widthStyle(model.width) }).children(
      Chart(h, {
        key: "chart",
        props: {
          definition: model.definition as never,
          ...sizeOf(model.height, model.extras as Extras),
          ariaLabel: "Chart",
          ...(model.extras as Extras),
          revision: model.touches,
          ...handlersOf(callback)
        }
      })
    )
  }
})

export const subjects: Subjects = {
  chart: async ({ root, params, callback }) => {
    const scope = Effect.runSync(Scope.make())
    const mounted = await Effect.runPromise(
      BrowserHost.mountEffect(Subject, { params, callback }, root, { head: false }).pipe(Scope.provide(scope))
    )
    const drain = () => new Promise<void>((resolve) => queueMicrotask(resolve))
    const send = async (message: ReturnType<typeof Message.SetRows> | ReturnType<typeof Message.SetHeight> | ReturnType<typeof Message.SetWidth> | ReturnType<typeof Message.SetKind> | ReturnType<typeof Message.SetExtras> | ReturnType<typeof Message.Touch>) => {
      mounted.send(message)
      await drain()
    }
    return {
      commands: {
        setData: (count: Json = 0, seed: Json = 1) => send(Message.SetRows({ rows: makeRows(Number(count), Number(seed)) })),
        setHeight: (height: Json = 0) => send(Message.SetHeight({ height: Number(height) })),
        setWidth: (width: Json = 0) => send(Message.SetWidth({ width: width as number | string })),
        setKind: (kind: Json = "spark") => send(Message.SetKind({ kind: String(kind) })),
        setExtras: (extras: Json = {}) => send(Message.SetExtras({ extras })),
        touch: () => send(Message.Touch()),
        setFont: (family: Json = "") => {
          root.querySelector<HTMLElement>(".ts-chart-surface")!.style.fontFamily = String(family)
        }
      },
      unmount: () => Effect.runPromise(Scope.close(scope, Exit.void))
    }
  }
}

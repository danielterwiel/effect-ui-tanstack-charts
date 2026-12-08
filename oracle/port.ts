import { Effect, Exit, Schema, Scope } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Chart } from "../src/index.ts"
import type { Json, Subjects } from "./kit/types.ts"
import { buildDefinition, makeRows, pointOf, widthStyle } from "./shared.ts"
import type { ChartParams, Kind, Row } from "./shared.ts"

const Message = UiSchema.TaggedEnum({
  SetRows: { rows: Schema.Any },
  SetHeight: { height: Schema.Number },
  SetWidth: { width: Schema.Union([Schema.Number, Schema.String]) },
  SetKind: { kind: Schema.String }
})

const Subject = Html.component({
  name: "OracleChart",
  props: Schema.Struct({ params: Schema.Any, callback: Schema.Any }),
  model: Schema.Struct({ rows: Schema.Any, height: Schema.Number, width: Schema.Union([Schema.Number, Schema.String]), kind: Schema.String, definition: Schema.Any }),
  message: Message
}).make({
  init: ($) => {
    const params = $.props.params as ChartParams
    return $.set({
      rows: params.rows,
      height: params.height ?? 240,
      width: params.width ?? 480,
      kind: params.kind,
      definition: buildDefinition(params.kind, params.rows)
    })
  },
  update: {
    SetRows: ($, { rows }) => $.evolve({ rows, definition: buildDefinition($.model.kind as Kind, rows as ReadonlyArray<Row>) }),
    SetHeight: ($, { height }) => $.evolve({ height }),
    SetWidth: ($, { width }) => $.evolve({ width }),
    SetKind: ($, { kind }) => $.evolve({ kind, definition: buildDefinition(kind as Kind, $.model.rows as ReadonlyArray<Row>) })
  },
  view: (h, model) => {
    const callback = h.props.callback as (name: string) => (...args: ReadonlyArray<unknown>) => void
    return h.div.attr("data-testid", "frame").style({ width: widthStyle(model.width) }).children(
      Chart(h, {
        key: "chart",
        props: {
          definition: model.definition as never,
          height: model.height,
          ariaLabel: "Chart",
          onFocusChange: (point) => callback("onFocusChange")(pointOf(point)),
          onSelect: (point) => callback("onSelect")(pointOf(point))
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
    const send = async (message: ReturnType<typeof Message.SetRows> | ReturnType<typeof Message.SetHeight> | ReturnType<typeof Message.SetWidth> | ReturnType<typeof Message.SetKind>) => {
      mounted.send(message)
      await drain()
    }
    return {
      commands: {
        setData: (count: Json = 0, seed: Json = 1) => send(Message.SetRows({ rows: makeRows(Number(count), Number(seed)) })),
        setHeight: (height: Json = 0) => send(Message.SetHeight({ height: Number(height) })),
        setWidth: (width: Json = 0) => send(Message.SetWidth({ width: width as number | string })),
        setKind: (kind: Json = "spark") => send(Message.SetKind({ kind: String(kind) }))
      },
      unmount: () => Effect.runPromise(Scope.close(scope, Exit.void))
    }
  }
}

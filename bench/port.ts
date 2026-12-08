import { Effect, Schema, Scope } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import type { BenchCases } from "../scripts/bench/types.ts"
import { Chart } from "../src/index.ts"
import { definitionOf, first, frames } from "./shared.ts"

const Message = UiSchema.TaggedEnum({ SetRows: { rows: Schema.Any } })

const Subject = Html.component({
  name: "BenchChart",
  model: Schema.Struct({ definition: Schema.Any }),
  message: Message
}).make({
  init: ($) => $.set({ definition: definitionOf(first) }),
  update: { SetRows: ($, { rows }) => $.set({ definition: definitionOf(rows as typeof first) }) },
  view: (h, model) => Chart(h, { key: "chart", props: { definition: model.definition as never, height: 300, ariaLabel: "Chart" } })
})

const mount = async (root: HTMLElement) => {
  const scope = Effect.runSync(Scope.make())
  return Effect.runPromise(BrowserHost.mountEffect(Subject, {}, root, { head: false }).pipe(Scope.provide(scope)))
}

export const cases: BenchCases = {
  "first mount": async (root) => {
    await mount(root)
  },
  "200 data updates": async (root) => {
    const mounted = await mount(root)
    for (const rows of frames) {
      mounted.send(Message.SetRows({ rows }))
      await Promise.resolve()
    }
    if (root.querySelector("svg path") === null) throw new Error("the chart is not drawn")
  }
}

import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { buildDefinition } from "../oracle/shared.ts"
import { Chart } from "../src/index.ts"
import { panels } from "./shared.ts"

const Demo = Html.component({ name: "Demo", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.children(
      panels.map((panel) =>
        h.section
          .key(panel.label)
          .attr("data-panel", panel.label)
          .style({ width: `${panel.width}px`, margin: "8px" })
          .children(
            Chart(h, {
              key: panel.label,
              props: { definition: buildDefinition(panel.kind, panel.rows) as never, height: panel.height, ariaLabel: panel.label }
            })
          )
      )
    )
})

export const mount = async (root: HTMLElement): Promise<void> => {
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(BrowserHost.mountEffect(Demo, {}, root, { head: false }).pipe(Scope.provide(scope)))
}

import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Chart, defineChart, lineY, scaleLinear } from "../src/index.ts"

const definition = defineChart({
  marks: [lineY([{ x: 0, y: 1 }, { x: 1, y: 3 }], { x: "x", y: "y" })],
  scales: { x: { scale: scaleLinear().domain([0, 1]) }, y: { scale: scaleLinear().domain([1, 3]) } }
})

const App = Html.component({ name: "App", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => Chart(h, { key: "chart", props: { definition, height: 200, ariaLabel: "Chart" } })
})

const root = document.getElementById("root")
if (root !== null) {
  const scope = Effect.runSync(Scope.make())
  void Effect.runPromise(BrowserHost.mountEffect(App, {}, root, { head: false }).pipe(Scope.provide(scope)))
}

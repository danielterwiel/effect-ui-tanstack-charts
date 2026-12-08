import { mountProduction } from "effect-ui-harness/production.ts"
import { describe, expect, it } from "vitest"
import { Chart, defineChart, lineY, scaleLinear } from "../src/index.ts"

const definition = defineChart({
  marks: [lineY([{ month: 1, value: 8 }, { month: 2, value: 12 }], { x: "month", y: "value" })],
  scales: { x: { scale: scaleLinear().domain([1, 2]) }, y: { scale: scaleLinear().domain([8, 12]) } }
})

describe("Chart with the scheduling a page gets", () => {
  it("draws the SVG once the mount has run and removes it on unmount", async () => {
    const mounted = await mountProduction(Chart, { definition, width: 480, height: 260, ariaLabel: "Revenue" })
    await expect.poll(() => mounted.container.querySelector("svg path")).not.toBeNull()
    await mounted.unmount()
    expect(mounted.container.querySelector("svg")).toBeNull()
  })
})

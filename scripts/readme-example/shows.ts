import assert from "node:assert/strict"
import type { Page } from "./usage.ts"

export const shows = async (page: Page): Promise<string> => {
  const svg = await page.until("the chart", () => page.document.querySelector<SVGSVGElement>("#root main > .ts-chart-host > .ts-chart-surface > svg.ts-chart"))
  assert.equal(page.document.querySelector("#root main > h1")?.textContent, "Revenue")
  assert.equal(svg.getAttribute("aria-label"), "Revenue by month")
  assert.equal(svg.getAttribute("viewBox"), "0 0 480 240")
  const paths = svg.querySelectorAll("path.ts-chart__line, .ts-chart__line > path")
  assert.equal(paths.length, 1)
  assert.equal(paths[0]?.getAttribute("d")?.split("L").length, 3)
  assert.equal(svg.querySelector("[data-ts-focus-layer] circle"), null)

  svg.dispatchEvent(new page.window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }))

  const mark = await page.until("the focus mark", () => svg.querySelector("[data-ts-focus-layer] circle"))
  assert.match(mark.getAttribute("data-ts-key") ?? "", /:jan$/)
  assert.equal(svg.querySelectorAll("[data-ts-focus-layer] circle").length, 1)
  return "a line chart of three points in a 480 by 240 frame labelled \"Revenue by month\", and, after an arrow key, one focus mark on the first point, \"jan\""
}

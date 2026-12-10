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

  const marked = () => Array.from(svg.querySelectorAll("[data-ts-focus-layer] circle"), (mark) => mark.getAttribute("data-ts-key")?.split(":").pop()).join()
  svg.focus()
  await page.until("the focus mark on the first point", () => (marked() === "jan" ? svg : null))

  svg.dispatchEvent(new page.window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }))
  await page.until("the focus mark on the second point", () => (marked() === "feb" ? svg : null))
  return "a line chart of three points in a 480 by 240 frame labelled \"Revenue by month\", one focus mark on the first point, \"jan\", when the chart gets the focus, and that mark on \"feb\" after the right arrow key"
}

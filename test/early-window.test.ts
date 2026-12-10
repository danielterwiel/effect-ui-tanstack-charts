import { Effect, Exit, Scheduler, Scope } from "effect"
import { BrowserHost } from "effect/ui/html"
import { afterEach, describe, expect, it, vi } from "vitest"
import { barY, Chart, defineChart, lineY, scaleBand, scaleLinear } from "../src/index.ts"
import type { ChartProps } from "../src/index.ts"

interface Stepped {
  readonly scheduler: Scheduler.Scheduler
  readonly pending: () => number
  readonly step: () => void
}

const steppedScheduler = (): Stepped => {
  const queue: Array<() => void> = []
  const dispatcher: Scheduler.SchedulerDispatcher = {
    scheduleTask: (task) => {
      queue.push(task)
    },
    flush: () => {
      while (queue.length > 0) queue.shift()!()
    }
  }
  return {
    scheduler: { executionMode: "async", shouldYield: () => false, makeDispatcher: () => dispatcher },
    pending: () => queue.length,
    step: () => queue.shift()?.()
  }
}

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
const deadlineMs = 4_000

const stepUntil = async (stepped: Stepped, reached: () => boolean, quietFor = 3): Promise<number> => {
  const deadline = Date.now() + deadlineMs
  let steps = 0
  let quiet = 0
  for (;;) {
    await nextTask()
    if (Date.now() >= deadline) return steps
    if (stepped.pending() > 0) {
      stepped.step()
      steps++
      quiet = 0
      continue
    }
    if (reached()) {
      quiet++
      if (quiet > quietFor) return steps
    }
  }
}

const line = (values: ReadonlyArray<number>) =>
  defineChart({
    marks: [lineY(values.map((value, index) => ({ id: `p${index}`, month: index + 1, value })), { x: "month", y: "value", key: "id" })],
    scales: { x: { scale: scaleLinear().domain([1, values.length]) }, y: { scale: scaleLinear().domain([0, 20]) } }
  })

const bars = (values: ReadonlyArray<number>) =>
  defineChart({
    marks: [barY(values.map((value, index) => ({ id: `b${index}`, name: `n${index}`, value })), { x: "name", y: "value", key: "id" })],
    scales: { x: { scale: scaleBand().domain(values.map((_value, index) => `n${index}`)) }, y: { scale: scaleLinear().domain([0, 20]) } }
  })

type Props = ChartProps<any, any, any>

interface Page {
  readonly container: HTMLElement
  readonly root: { readonly setProps: (props: Props) => void }
  readonly close: () => Promise<void>
}

const pages: Array<Page> = []

const open = async (scheduler: Scheduler.Scheduler | undefined, props: Props): Promise<Page> => {
  const container = document.body.appendChild(document.createElement("div"))
  const scope = Effect.runSync(Scope.make())
  const mounting = BrowserHost.mountEffect(Chart, props as never, container).pipe(Scope.provide(scope))
  const root = await Effect.runPromise(
    scheduler === undefined ? mounting : Effect.provideService(mounting, Scheduler.Scheduler, scheduler)
  )
  const page: Page = {
    container,
    root: root as unknown as Page["root"],
    close: async () => {
      await Effect.runPromise(Scope.close(scope, Exit.void))
      container.remove()
    }
  }
  pages.push(page)
  return page
}

const closePage = async (page: Page) => {
  await page.close()
  pages.splice(pages.indexOf(page), 1)
}

afterEach(async () => {
  for (const page of pages.splice(0)) await page.close()
  vi.restoreAllMocks()
})

const read = (page: Page) => {
  const svg = page.container.querySelector("svg.ts-chart")
  return {
    host: page.container.querySelector(".ts-chart-host")?.getAttribute("style") ?? null,
    viewBox: svg?.getAttribute("viewBox") ?? null,
    label: svg?.getAttribute("aria-label") ?? null,
    paths: [...(svg?.querySelectorAll("path") ?? [])].map((path) => path.getAttribute("d")).filter((d) => d !== null && d.includes("L")).map((d) => d!.split("L").length),
    rects: svg?.querySelectorAll(".ts-chart__bar, [data-ts-mark] rect, rect[data-ts-key]").length ?? 0,
    keys: [...(svg?.querySelectorAll("[data-ts-key]") ?? [])].map((node) => node.getAttribute("data-ts-key")).length
  }
}

const first: Props = { definition: line([8, 12, 9]), width: 480, height: 240, ariaLabel: "first" }

const changes: ReadonlyArray<readonly [string, ReadonlyArray<Props>]> = [
  ["new data", [{ ...first, definition: line([1, 2, 3, 4, 5, 6]) }]],
  ["a new size", [{ ...first, width: 640, height: 300 }]],
  ["a new label and revision", [{ ...first, ariaLabel: "second", revision: 1 }]],
  ["data, then size, then data again in one task", [
    { ...first, definition: line([1, 2, 3, 4]) },
    { ...first, definition: line([1, 2, 3, 4]), width: 300, height: 200 },
    { definition: bars([3, 6, 9, 12, 15]), width: 300, height: 200, ariaLabel: "bars" }
  ]]
]

describe("the early window: props that change between the mount of Chart and the start of its Mount's change stream", () => {
  it.each(changes)("%s reaches the chart, whichever scheduler task it comes after", async (_name, sequence) => {
    const counting = steppedScheduler()
    const settling = await open(counting.scheduler, first)
    const starts = await stepUntil(counting, () => true)
    const drawn = read(settling)
    await closePage(settling)
    expect(drawn.viewBox).toBe("0 0 480 240")

    const reference = await open(undefined, sequence.at(-1)!)
    await expect.poll(() => read(reference).viewBox).not.toBeNull()
    const expected = read(reference)
    await closePage(reference)

    const outcomes: Array<unknown> = []
    for (let afterStarts = 0; afterStarts <= starts; afterStarts++) {
      const stepped = steppedScheduler()
      const page = await open(stepped.scheduler, first)
      for (let started = 0; started < afterStarts; started++) {
        stepped.step()
        await nextTask()
      }
      for (const props of sequence) page.root.setProps(props)
      await stepUntil(stepped, () => true)
      outcomes.push(read(page))
      await closePage(page)
    }
    expect(outcomes).toEqual(outcomes.map(() => expected))
  }, 60_000)

  it("with the page's own scheduler ending its slice after every task, new data set right after the mount is drawn", async () => {
    let reads = 0
    const now = performance.now.bind(performance)
    vi.spyOn(performance, "now").mockImplementation(() => now() + ++reads * 6)
    const page = await open(undefined, first)
    page.root.setProps({ ...first, definition: line([1, 2, 3, 4, 5, 6]) })
    const deadline = Date.now() + deadlineMs
    while (read(page).paths[0] !== 6 && Date.now() < deadline) await nextTask()
    expect(read(page).paths).toEqual([6])
  })
})

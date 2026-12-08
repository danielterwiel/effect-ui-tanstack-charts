import type { BenchPlan } from "../scripts/bench/types.ts"

export const plan: BenchPlan = {
  runs: 12,
  cases: [
    { name: "first mount", note: "a line chart with 10,000 points" },
    { name: "200 data updates", note: "a new 10,000-point data set each time, mounted first" }
  ]
}

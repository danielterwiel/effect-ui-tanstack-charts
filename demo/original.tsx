import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Chart } from "@tanstack/charts/react"
import { buildDefinition } from "../oracle/shared.ts"
import { panels } from "./shared.ts"

const Demo = () => (
  <div>
    {panels.map((panel) => (
      <section key={panel.label} data-panel={panel.label} style={{ width: panel.width, margin: 8 }}>
        <Chart definition={buildDefinition(panel.kind, panel.rows)} height={panel.height} ariaLabel={panel.label} />
      </section>
    ))}
  </div>
)

export const mount = (root: HTMLElement): void => {
  flushSync(() => {
    createRoot(root).render(<Demo />)
  })
}

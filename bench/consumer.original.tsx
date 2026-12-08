import { createRoot } from "react-dom/client"
import { defineChart, lineY } from "@tanstack/charts"
import { Chart } from "@tanstack/charts/react"
import { scaleLinear } from "@tanstack/charts/scales/linear"

const definition = defineChart({
  marks: [lineY([{ x: 0, y: 1 }, { x: 1, y: 3 }], { x: "x", y: "y" })],
  scales: { x: { scale: scaleLinear().domain([0, 1]) }, y: { scale: scaleLinear().domain([1, 3]) } }
})

const root = document.getElementById("root")
if (root !== null) {
  createRoot(root).render(<Chart definition={definition} height={200} ariaLabel="Chart" />)
}

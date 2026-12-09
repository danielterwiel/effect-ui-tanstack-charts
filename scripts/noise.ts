import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { PNG } from "pngjs"
import { states } from "../demo/states.ts"
import { buildPages } from "./shared/pages.ts"
import { serveStatic } from "./shared/serve.ts"
import { loadKitConfig, repositoryRoot } from "./shared/config.ts"
import { capture } from "./screens/run.ts"
import { slug } from "./screens/types.ts"

const runs = Number(process.argv[2] ?? 20)
const names = process.argv.slice(3)
const outDir = path.join(repositoryRoot, ".cache/demo")
const shots = path.join(repositoryRoot, ".cache/noise")
rmSync(shots, { recursive: true, force: true })
mkdirSync(shots, { recursive: true })
await buildPages({
  root: repositoryRoot,
  pagesDir: path.join(repositoryRoot, "demo"),
  pages: ["index.html", "side.html"],
  outDir,
  alias: { "demo-sides/original": path.join(repositoryRoot, "demo/original.tsx"), "demo-sides/port": path.join(repositoryRoot, "demo/port.ts") }
})
const server = await serveStatic(outDir, loadKitConfig().ports.screens)
const compare = (a: string, b: string) => {
  const x = PNG.sync.read(readFileSync(a))
  const y = PNG.sync.read(readFileSync(b))
  let pixels = 0
  let level = 0
  for (let i = 0; i < x.data.length; i += 4) {
    const d = Math.max(Math.abs(x.data[i]! - y.data[i]!), Math.abs(x.data[i + 1]! - y.data[i + 1]!), Math.abs(x.data[i + 2]! - y.data[i + 2]!))
    if (d > 0) {
      pixels++
      level = Math.max(level, d)
    }
  }
  return { pixels, level }
}
const lines: Array<string> = []
try {
  for (const state of states.filter((s) => s.allow !== undefined && (names.length === 0 || names.includes(s.name)))) {
    const files: Record<"original" | "port", Array<string>> = { original: [], port: [] }
    for (let n = 0; n < runs; n++) {
      for (const side of ["original", "port"] as const) {
        const file = path.join(shots, `${slug(state.name)}.${side}.${n}.png`)
        await capture(server.origin, state, side, file, "noise")
        files[side].push(file)
      }
    }
    for (const side of ["original", "port"] as const) {
      const diffs = files[side].slice(1).map((f) => compare(files[side][0]!, f))
      const differing = diffs.filter((d) => d.pixels > 0)
      const line = `${state.name} | ${side} against its own first run | ${differing.length} of ${diffs.length} runs differ | most pixels ${Math.max(0, ...diffs.map((d) => d.pixels))} | highest level ${Math.max(0, ...diffs.map((d) => d.level))}`
      lines.push(line)
      console.log(line)
    }
    const cross = files.original.map((f, n) => compare(f, files.port[n]!))
    const crossLine = `${state.name} | original against port, same run | ${cross.filter((d) => d.pixels > 0).length} of ${cross.length} runs differ | most pixels ${Math.max(0, ...cross.map((d) => d.pixels))} | highest level ${Math.max(0, ...cross.map((d) => d.level))}`
    lines.push(crossLine)
    console.log(crossLine)
  }
} finally {
  await server.close()
}
writeFileSync(path.join(shots, "noise.txt"), `${lines.join("\n")}\n`)

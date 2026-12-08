import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"
import { testSettings } from "./scripts/shared/test-aliases.ts"

const root = path.dirname(fileURLToPath(import.meta.url))

const portTests = ["test/**/*.{test,spec}.{ts,tsx,js,jsx,mts,mjs}", "test/**/__tests__/**/*.{ts,tsx,js,jsx}"]
const endToEndSpecs: Array<string> = []
const kitTests = ["scripts/**/*.test.ts", "oracle/kit/**/*.test.ts"]
const kitDomTests = ["scripts/**/*.dom.test.ts", "oracle/kit/**/*.dom.test.ts"]

const portSettings = testSettings(root)

export default defineConfig({
  test: {
    projects: [
      {
        ...portSettings,
        test: {
          name: "port",
          root,
          environment: "jsdom",
          globals: true,
          include: portTests,
          exclude: ["**/node_modules/**", ...endToEndSpecs],
          setupFiles: ["./vitest.setup.ts"]
        }
      },
      {
        ...portSettings,
        test: {
          name: "harness",
          root,
          environment: "jsdom",
          include: ["harness/test/**/*.test.{ts,tsx}"],
          exclude: ["**/node_modules/**"]
        }
      },
      {
        test: {
          name: "kit",
          root,
          environment: "node",
          include: kitTests,
          exclude: ["**/node_modules/**", ...kitDomTests],
          testTimeout: 30_000
        }
      },
      {
        test: {
          name: "kit-dom",
          root,
          environment: "jsdom",
          include: kitDomTests,
          exclude: ["**/node_modules/**"]
        }
      }
    ]
  }
})

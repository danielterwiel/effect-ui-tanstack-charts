import { buildDefinition, makeRows } from "../oracle/shared.ts"
import type { Row } from "../oracle/shared.ts"

export const points = 10_000
export const updates = 200

export const first = makeRows(points, 1)
export const frames = Array.from({ length: updates }, (_, index) => makeRows(points, index + 2))

export const definitionOf = (rows: ReadonlyArray<Row>) => buildDefinition("line", rows)

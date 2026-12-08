import { describe, expectTypeOf, it } from 'vitest'
import { Html } from 'effect/ui/html'
import { defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from 'd3-scale'
import { Chart } from '../src/index'
import type { ChartProps } from '../src/index'

const data = [
  { id: 'jan', month: 1, value: 8 },
  { id: 'feb', month: 2, value: 12 },
]
const definition = defineChart({
  marks: [lineY(data, { x: 'month', y: 'value', key: 'id' })],
  scales: {
    x: { scale: scaleLinear().domain([1, 2]) },
    y: { scale: scaleLinear().domain([8, 12]) },
  },
})

describe('Chart signatures', () => {
  it('infers the datum and coordinate types of the callbacks from the definition', () => {
    const view = <M>(h: Html.H<M>) =>
      Chart(h, {
        key: 'chart',
        props: {
          definition,
          ariaLabel: 'Static revenue',
          onFocusChange: (point) => {
            expectTypeOf(point?.xValue).toEqualTypeOf<number | undefined>()
            expectTypeOf(point?.yValue).toEqualTypeOf<number | undefined>()
            expectTypeOf(point?.datum).toEqualTypeOf<
              (typeof data)[number] | undefined
            >()
          },
          onSelect: (point) => {
            expectTypeOf(point?.xValue).toEqualTypeOf<number | undefined>()
          },
          onRender: ({ interaction, scene }) => {
            const resolved = interaction.resolvePointer(0, 0)
            expectTypeOf(resolved?.point.datum).toEqualTypeOf<
              (typeof data)[number] | undefined
            >()
            interaction.setControlledFocus(resolved, { source: 'pointer' })
            interaction.setControlledFocus(resolved?.point ?? null)
            expectTypeOf(scene.points).items.toMatchTypeOf<{
              datum: (typeof data)[number]
            }>()
          },
        },
      })
    expectTypeOf(view).toBeFunction()
  })

  it('accepts a class name and an inline style next to the definition', () => {
    expectTypeOf<ChartProps<unknown>['className']>().toEqualTypeOf<
      string | undefined
    >()
    expectTypeOf<ChartProps<unknown>['style']>().not.toBeAny()
    expectTypeOf<ChartProps<unknown>['ariaLabel']>().toEqualTypeOf<string>()
  })
})

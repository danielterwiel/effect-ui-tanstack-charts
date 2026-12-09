import { describe, expect, it, vi } from 'vitest'
import { Effect, Schema } from 'effect'
import { Component, Mount } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { act, drain, render } from '@testing-library/react'
import { areaY, defineChart, dot, lineY } from '@tanstack/charts'
import type {
  ChartDefinition,
  ChartInteractionController,
} from '@tanstack/charts'
import { renderChartSvgWithResources } from '@tanstack/charts/svg/resources'
import { canvasChartRenderer } from '@tanstack/charts/canvas'
import { tooltip } from '@tanstack/charts/tooltip'
import { scaleLinear } from 'd3-scale'
import { Chart } from '../src/index'

const data = [
  { id: 'jan', month: 1, value: 8 },
  { id: 'feb', month: 2, value: 12 },
]
const definition = defineChart({
  marks: [
    lineY(data, {
      id: 'revenue',
      x: 'month',
      y: 'value',
      key: 'id',
      points: true,
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([1, 2]) },
    y: { scale: scaleLinear().domain([8, 12]) },
  },
})
const mixedDefinition = defineChart({
  marks: [
    lineY(data, {
      id: 'canvas-revenue',
      x: 'month',
      y: 'value',
      renderer: canvasChartRenderer,
    }),
    dot(data, { id: 'svg-points', x: 'month', y: 'value' }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([1, 2]) },
    y: { scale: scaleLinear().domain([8, 12]) },
  },
})

const typedDynamicDefinition = defineChart(() => ({
  marks: [
    lineY(data, {
      x: 'month',
      y: 'value',
      key: 'id',
      stroke: 'red',
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([1, 2]) },
    y: { scale: scaleLinear().domain([8, 12]) },
  },
}))
const widenedDefinition: ChartDefinition<
  (typeof data)[number],
  number,
  number
> = data.length > 0 ? definition : typedDynamicDefinition
const broadFocusDefinition = defineChart(definition, {
  maxFocusDistance: 1_000,
})
const focusDisabledDefinition = defineChart(definition, { focus: false })
void widenedDefinition
void focusDisabledDefinition

const mountHtml = (chart: ReturnType<typeof render>['rerender'] extends (n: infer N) => void ? N : never): string => {
  const target = document.createElement('div')
  render(chart as never, { container: target })
  drain()
  return target.innerHTML
}

describe('React adapter', () => {
  it('positions framework tick content from resolved layout across size and direction changes', async () => {
    const target = document.createElement('div')
    document.body.append(target)
    const labels = { current: null as HTMLOListElement | null }
    const values = [0, 1, 2]
    let root: ReturnType<typeof render> | undefined
    for (const reverse of [false, true]) {
      for (const height of [200, 320]) {
        const definition = defineChart({
          margin: { left: 72 },
          marks: [lineY([0, 2, 1])],
          scales: {
            x: { scale: scaleLinear },
            y: {
              scale: scaleLinear().domain([0, 2]),
              reverse,
              axis: { ticks: { values }, tickLabels: false },
            },
          },
        })
        const chart = (
          <div style={{ position: 'relative' }}>
            <ol ref={labels}>
              {values.map((value) => (
                <li key={value}>{value}</li>
              ))}
            </ol>
            <Chart
              definition={definition}
              width={480}
              height={height}
              ariaLabel="Framework tick labels"
              onRender={({ scene }) => {
                Array.from(labels.current!.children).forEach(
                  (element, index) => {
                    const label = element as HTMLElement
                    label.style.top = `${scene.scales.y!.map(values[index]!)}px`
                    label.style.left = `${scene.chart.x - 8}px`
                  },
                )
              }}
            />
          </div>
        )
        await act(async () => {
          if (root) root.rerender(chart)
          else root = render(chart, { container: target })
        })
        values.forEach((value, index) => {
          const stub = target.querySelector(
            `[data-ts-key="y-tick-rule:number:${value}"]`,
          )!
          const label = labels.current!.children[index] as HTMLElement
          expect(parseFloat(label.style.top)).toBeCloseTo(
            Number(stub.getAttribute('y1')),
            3,
          )
          expect(parseFloat(label.style.left)).toBeCloseTo(
            Number(stub.getAttribute('x1')) - 8,
            3,
          )
        })
      }
    }
    await act(async () => root!.unmount())
    target.remove()
  })

  it('builds and serializes a client-only chart once before parent layout effects', async () => {
    const build = vi.fn(() => definition)
    const dynamic = defineChart(build)
    const serialize = vi.fn(renderChartSvgWithResources)
    const target = document.createElement('div')
    const observed = vi.fn()
    const ObserveLayout = Mount.make('ObserveLayout', {}, () =>
      Effect.sync(() => {
        observed(target.querySelector('svg path'))
        return Component.noop
      }),
    )
    const Parent = Html.component({
      name: 'Parent',
      model: Schema.Null,
      message: Schema.Never,
    }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        h.div.onMount(ObserveLayout()).children(
          Chart(h, {
            key: 'chart',
            props: {
              definition: dynamic,
              renderSvg: serialize,
              width: 480,
              height: 260,
              ariaLabel: 'Revenue',
            },
          }),
        ),
    })
    const { unmount } = render(Parent, { container: target })
    await act(async () => {})
    expect(build).toHaveBeenCalledTimes(1)
    expect(serialize).toHaveBeenCalledTimes(1)
    expect(observed).toHaveBeenCalledWith(expect.any(SVGElement))
    await act(async () => unmount())
  })

  it('avoids a post-mount font read but refreshes typography on later updates', async () => {
    const target = document.createElement('div')
    document.body.append(target)
    const serialize = vi.fn(renderChartSvgWithResources)
    const original = window.getComputedStyle.bind(window)
    const reads: boolean[] = []
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((element) => {
        if (element.classList.contains('ts-chart-surface')) {
          reads.push(Boolean(element.querySelector('svg')))
        }
        return original(element)
      })
    const chart = (revision: number) => (
      <Chart
        definition={definition}
        renderSvg={serialize}
        width={480}
        height={260}
        ariaLabel="Revenue"
        revision={revision}
      />
    )
    const root = render(chart(0), { container: target })
    try {
      await act(async () => {})
      expect(reads.length).toBeGreaterThan(0)
      expect(reads).not.toContain(true)
      expect(serialize).toHaveBeenCalledTimes(1)
      const surface = target.querySelector<HTMLElement>('.ts-chart-surface')!
      surface.style.fontFamily = 'monospace'
      await act(async () => root.rerender(chart(1)))
      expect(reads).toContain(true)
      expect(serialize).toHaveBeenCalledTimes(2)
    } finally {
      await act(async () => root.unmount())
      spy.mockRestore()
      target.remove()
    }
  })

  it('server-renders the complete shared SVG renderer output', () => {
    const html = mountHtml(
      <Chart
        definition={definition}
        width={480}
        height={260}
        ariaLabel="Revenue"
        ariaDescription="Monthly revenue"
      />,
    )

    expect(html).toContain('class="ts-chart-host"')
    expect(html).toContain('class="ts-chart"')
    expect(html).toContain('aria-label="Revenue"')
    expect(html).toContain('<desc>Monthly revenue</desc>')
    expect(html).toContain('<path')
  })

  it('server-renders Canvas marks between SVG layers when a mark opts in', () => {
    const getContext = mockCanvasContexts()
    const html = mountHtml(
      <Chart
        definition={mixedDefinition}
        width={480}
        height={260}
        ariaLabel="Mixed revenue"
      />,
    )
    getContext.mockRestore()

    expect(html).toContain('class="ts-chart ts-chart-layers"')
    expect(html).toContain('ts-chart-canvas__scene')
    expect(html).toContain('data-ts-key="svg-points"')
    expect(html).not.toContain('data-ts-key="canvas-revenue"')
  })

  it('server-renders a deterministic proportional size', () => {
    const html = mountHtml(
      <Chart
        definition={definition}
        initialWidth={480}
        aspectRatio={2}
        ariaLabel="Revenue"
      />,
    )

    expect(html).toContain('viewBox="0 0 480 240"')
    expect(html).toContain('aspect-ratio:2')
    expect(html).not.toContain('aspect-ratio:2px')
  })

  it('derives proportional initial geometry from an explicit width', () => {
    const html = mountHtml(
      <Chart
        definition={definition}
        width={900}
        initialWidth={480}
        aspectRatio={3}
        ariaLabel="Revenue"
      />,
    )

    expect(html).toContain('viewBox="0 0 900 300"')
    expect(html).toContain('width:900px')
    expect(html).toContain('aspect-ratio:3')
    expect(html).not.toContain('aspect-ratio:3px')
  })

  it.each([0, -2, Number.NaN, Number.POSITIVE_INFINITY])(
    'falls back consistently for an invalid aspect ratio (%s)',
    (aspectRatio) => {
      const html = mountHtml(
        <Chart
          definition={definition}
          width={480}
          aspectRatio={aspectRatio}
          ariaLabel="Revenue"
        />,
      )

      expect(html).toContain('viewBox="0 0 480 320"')
      expect(html).toContain('height:320px')
      expect(html).not.toContain('aspect-ratio')
    },
  )

  it('server-renders an explicit SVG tab index', () => {
    const html = mountHtml(
      <Chart
        definition={definition}
        width={480}
        height={260}
        ariaLabel="Revenue"
        tabIndex={4}
      />,
    )

    expect(html).toContain('tabindex="4"')
  })

  it('server-renders focus-disabled markup and hydrates it without replacing the SVG', async () => {
    const chart = (
      <Chart
        definition={focusDisabledDefinition}
        width={480}
        height={260}
        ariaLabel="Static revenue"
        tabIndex={4}
      />
    )
    const target = document.createElement('div')
    const root = render(chart, { container: target })
    await act(async () => {})
    const serverSvg = target.querySelector('svg')

    expect(serverSvg?.getAttribute('tabindex')).toBe('-1')
    expect(serverSvg?.querySelector('[data-ts-focus-layer]')).toBeNull()

    await act(async () => {
      root.rerender(chart)
    })

    expect(target.querySelector('svg')).toBe(serverSvg)
    expect(serverSvg?.getAttribute('tabindex')).toBe('-1')
    expect(serverSvg?.querySelector('[data-ts-focus-layer]')).toBeNull()
    await act(async () => root.unmount())
  })

  it('server-renders unique scoped resource IDs for sibling charts', () => {
    const gradientDefinition = defineChart({
      marks: [areaY([1, 3, 2], { fill: 'url(#fill)' })],
      scales: {
        x: { scale: scaleLinear().domain([0, 2]) },
        y: { scale: scaleLinear().domain([0, 3]) },
      },

      gradients: [
        {
          id: 'fill',
          stops: [
            { offset: 0, color: 'red' },
            { offset: 1, color: 'blue' },
          ],
        },
      ],
    })
    const html = mountHtml(
      <>
        <Chart
          definition={gradientDefinition}
          renderSvg={renderChartSvgWithResources}
          width={480}
          height={260}
          ariaLabel="First"
        />
        <Chart
          definition={gradientDefinition}
          renderSvg={renderChartSvgWithResources}
          width={480}
          height={260}
          ariaLabel="Second"
        />
      </>,
    )
    const ids = [...html.matchAll(/<linearGradient[^>]+id="([^"]+)"/g)].map(
      (match) => match[1],
    )

    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    expect(html).toContain(`fill="url(#${ids[0]})"`)
    expect(html).toContain(`fill="url(#${ids[1]})"`)
  })

  it('bridges pointer focus to the original datum', async () => {
    const target = document.createElement('div')
    const onFocusChange = vi.fn()
    const root = render(
      <Chart
        definition={broadFocusDefinition}
        width={480}
        height={260}
        ariaLabel="Revenue"
        onFocusChange={(point) => {
          onFocusChange(point)
        }}
      />,
      { container: target },
    )
    await act(async () => {})

    const svg = target.querySelector('svg')
    if (!svg) throw new Error('Expected an SVG chart')
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      right: 480,
      bottom: 260,
      left: 0,
      width: 480,
      height: 260,
      toJSON: () => ({}),
    })

    await act(async () => {
      svg.dispatchEvent(
        new MouseEvent('pointermove', {
          bubbles: true,
          clientX: 52,
          clientY: 200,
        }),
      )
    })

    expect(onFocusChange).toHaveBeenCalled()
    expect(onFocusChange.mock.calls.at(-1)?.[0]?.datum).toBe(data[0])
    expect(
      target.querySelector('[data-ts-focus-layer]')?.getAttribute('visibility'),
    ).toBe('visible')

    await act(async () => root.unmount())
  })

  it('exposes controlled focus through the SVG render context', async () => {
    const controlledDefinition = defineChart(definition, {
      pointer: false,
      focus: 'nearest-x',
      maxFocusDistance: 1_000,
    })
    const target = document.createElement('div')
    const onFocusChange = vi.fn()
    let interaction:
      | ChartInteractionController<(typeof data)[number], number, number>
      | undefined

    const root = render(
      <Chart
        definition={controlledDefinition}
        width={480}
        height={260}
        ariaLabel="Controlled revenue"
        onFocusChange={onFocusChange}
        onRender={(context) => {
          interaction = context.interaction
        }}
      />,
      { container: target },
    )
    await act(async () => {})

    const svg = target.querySelector('svg')
    if (!svg || !interaction) {
      throw new Error('Expected a controlled SVG chart')
    }
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      right: 480,
      bottom: 260,
      left: 0,
      width: 480,
      height: 260,
      toJSON: () => ({}),
    })

    await act(async () => {
      svg.dispatchEvent(
        new MouseEvent('pointermove', {
          bubbles: true,
          clientX: 52,
          clientY: 200,
        }),
      )
    })
    expect(onFocusChange).not.toHaveBeenCalled()

    const resolved = interaction.resolvePointer(52, 200)
    expect(resolved?.point.datum).toBe(data[0])
    await act(async () => {
      interaction?.setControlledFocus(resolved, { source: 'pointer' })
    })

    expect(onFocusChange).toHaveBeenLastCalledWith(resolved?.point)
    expect(
      target.querySelector('[data-ts-focus-layer]')?.getAttribute('visibility'),
    ).toBe('visible')

    await act(async () => {
      interaction?.setControlledFocus(null)
    })
    expect(onFocusChange).toHaveBeenLastCalledWith(null)
    expect(
      target.querySelector('[data-ts-focus-layer]')?.getAttribute('visibility'),
    ).toBe('hidden')

    await act(async () => root.unmount())
  })

  it('preserves the chart DOM when the definition is stable', async () => {
    const dynamicDefinition = defineChart(() => ({
      marks: [
        lineY(data, {
          x: 'month',
          y: 'value',
          key: 'id',
          stroke: 'red',
        }),
      ],
      scales: {
        x: { scale: scaleLinear().domain([1, 2]) },
        y: { scale: scaleLinear().domain([8, 12]) },
      },
    }))
    const target = document.createElement('div')

    const root = render(
      <Chart
        definition={dynamicDefinition}
        width={480}
        height={260}
        ariaLabel="Revenue"
        revision={0}
      />,
      { container: target },
    )
    await act(async () => {})
    const initialSvg = target.querySelector('svg')

    await act(async () => {
      root.rerender(
        <Chart
          definition={dynamicDefinition}
          width={480}
          height={260}
          ariaLabel="Revenue"
          revision={1}
        />,
      )
    })

    expect(target.querySelector('svg')).toBe(initialSvg)
    await act(async () => root.unmount())
  })

  it('mounts mixed marks without breaking the SVG render callback', async () => {
    const getContext = mockCanvasContexts()
    const target = document.createElement('div')
    const onRender = vi.fn()
    let root: ReturnType<typeof render> | undefined

    try {
      await act(async () => {
        root = render(
          <Chart
            definition={mixedDefinition}
            width={480}
            height={260}
            ariaLabel="Mixed revenue"
            onRender={onRender}
          />,
          { container: target },
        )
      })

      const context = onRender.mock.calls.at(-1)?.[0]
      expect(context.surface.element).toBe(
        target.querySelector('.ts-chart-layers'),
      )
      expect(context.surface.layers).toHaveLength(3)
      expect(context.svg).toBe(target.querySelectorAll('svg').item(1))
      expect(
        context.svg.querySelector('[data-ts-key="svg-points"]'),
      ).not.toBeNull()
    } finally {
      await act(async () => root!.unmount())
      getContext.mockRestore()
    }
  })
})

function mockCanvasContexts() {
  return vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => fakeCanvasContext())
}

function fakeCanvasContext(): CanvasRenderingContext2D {
  const gradient = { addColorStop() {} } as CanvasGradient
  return {
    save() {},
    restore() {},
    setTransform() {},
    clearRect() {},
    fillRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    rect() {},
    arc() {},
    arcTo() {},
    translate() {},
    rotate() {},
    clip() {},
    fill() {},
    stroke() {},
    fillText() {},
    strokeText() {},
    setLineDash() {},
    createLinearGradient: () => gradient,
    drawImage() {},
    globalAlpha: 1,
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '',
    fontStretch: 'normal',
    letterSpacing: '0px',
    direction: 'inherit',
    textAlign: 'left',
    textBaseline: 'alphabetic',
  } as unknown as CanvasRenderingContext2D
}

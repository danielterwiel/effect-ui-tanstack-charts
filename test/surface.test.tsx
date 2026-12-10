import { act, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { areaY, defineChart, lineY } from '@tanstack/charts'
import { renderChartSvgWithResources } from '@tanstack/charts/svg/resources'
import { scaleLinear } from 'd3-scale'
import { Chart } from '../src/index'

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

const draw = async (props: Record<string, unknown>) => {
  const result = render(
    <Chart definition={definition} ariaLabel="Revenue" {...props} />,
  )
  await act(async () => {})
  return result
}

describe('Chart surface (tests of this port)', () => {
  it('draws the complete shared SVG renderer output', async () => {
    const { container } = await draw({
      width: 480,
      height: 260,
      ariaDescription: 'Monthly revenue',
    })
    expect(container.querySelector('.ts-chart-host')).not.toBeNull()
    expect(container.querySelector('svg.ts-chart')).not.toBeNull()
    expect(container.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Revenue',
    )
    expect(container.querySelector('desc')?.textContent).toBe('Monthly revenue')
    expect(container.querySelector('path')).not.toBeNull()
  })

  it('derives a deterministic proportional size', async () => {
    const { container } = await draw({ initialWidth: 480, aspectRatio: 2 })
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
      '0 0 480 240',
    )
    expect(container.querySelector('.ts-chart-host')?.getAttribute('style')).toContain(
      'aspect-ratio: 2 / 1',
    )
  })

  it('derives proportional geometry from an explicit width', async () => {
    const { container } = await draw({
      width: 900,
      initialWidth: 480,
      aspectRatio: 3,
    })
    const style = container.querySelector('.ts-chart-host')?.getAttribute('style')
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
      '0 0 900 300',
    )
    expect(style).toContain('width: 900px')
    expect(style).toContain('aspect-ratio: 3 / 1')
  })

  it.each([0, -2, Number.NaN, Number.POSITIVE_INFINITY])(
    'falls back to the default height for an invalid aspect ratio (%s)',
    async (aspectRatio) => {
      const { container } = await draw({ width: 480, aspectRatio })
      const style = container.querySelector('.ts-chart-host')?.getAttribute('style')
      expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
        '0 0 480 320',
      )
      expect(style).toContain('height: 320px')
      expect(style).not.toContain('aspect-ratio')
    },
  )

  it('passes an explicit tab index to the SVG', async () => {
    const { container } = await draw({ width: 480, height: 260, tabIndex: 4 })
    expect(container.querySelector('svg')?.getAttribute('tabindex')).toBe('4')
  })

  it('gives the host the caller class name and inline style', async () => {
    const { container } = await draw({
      className: 'mine',
      style: { margin: 4, '--accent': 'red', opacity: 0.5 },
    })
    const host = container.querySelector<HTMLElement>('.ts-chart-host')!
    expect(host.className).toBe('ts-chart-host mine')
    expect(host.style.marginTop).toBe('4px')
    expect(host.style.getPropertyValue('--accent')).toBe('red')
    expect(host.style.opacity).toBe('0.5')
    expect(host.style.position).toBe('relative')
  })

  it('keeps the caller class name off the SVG, at the mount and after an update', async () => {
    const { container, rerender } = await draw({ className: 'mine' })
    const classOf = (selector: string) => container.querySelector(selector)?.getAttribute('class')
    expect(classOf('svg')).toBe('ts-chart')
    rerender(<Chart definition={definition} ariaLabel="Revenue" className="yours" />)
    await act(async () => {})
    expect(classOf('.ts-chart-host')).toBe('ts-chart-host yours')
    expect(classOf('svg')).toBe('ts-chart')
  })

  it('gives sibling charts different resource ids', async () => {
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
    const { container } = render(
      <div>
        <Chart definition={gradientDefinition} renderSvg={renderChartSvgWithResources} width={480} height={260} ariaLabel="First" />
        <Chart definition={gradientDefinition} renderSvg={renderChartSvgWithResources} width={480} height={260} ariaLabel="Second" />
      </div>,
    )
    await act(async () => {})
    const ids = [...container.querySelectorAll('linearGradient')].map((gradient) => gradient.id)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    expect(container.innerHTML).toContain(`fill="url(#${ids[0]})"`)
    expect(container.innerHTML).toContain(`fill="url(#${ids[1]})"`)
  })

  it('draws again when the definition or the size changes and keeps the SVG element', async () => {
    const { container, rerender } = await draw({ width: 480, height: 260 })
    const svg = container.querySelector('svg')
    const before = container.querySelector('path')?.getAttribute('d')
    const other = defineChart({
      marks: [lineY([...data].reverse(), { x: 'month', y: 'value', key: 'id' })],
      scales: {
        x: { scale: scaleLinear().domain([1, 2]) },
        y: { scale: scaleLinear().domain([8, 12]) },
      },
    })
    await act(async () => {
      rerender(<Chart definition={other} ariaLabel="Revenue" width={480} height={300} />)
    })
    expect(container.querySelector('svg')).toBe(svg)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 480 300')
    expect(container.querySelector('path')?.getAttribute('d')).not.toBe(before)
  })

  it('removes the SVG and the document listeners on unmount', async () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const { container, unmount } = await draw({ width: 480, height: 260 })
    const added = add.mock.calls.length
    unmount()
    expect(container.querySelector('svg')).toBeNull()
    expect(remove.mock.calls.length).toBeGreaterThanOrEqual(added)
  })
})

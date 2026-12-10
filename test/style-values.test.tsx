import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from 'd3-scale'
import { Chart } from '../src/index'

const reactSource = readFileSync('node_modules/react-dom/cjs/react-dom-client.development.js', 'utf8')
const reactNames = /unitlessNumbers = new Set\(\s*"([^"]+)"/.exec(reactSource)![1]!.split(' ')

type Write = readonly [string, string]

const recording = (writes: Array<Write>) => {
  const create = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string, options?: ElementCreationOptions) => {
    const element = create(tag, options)
    const style = element.style
    Object.defineProperty(element, 'style', {
      value: new Proxy(style, {
        get: (target, key) => {
          if (key === 'setProperty') return (name: string, value: string) => { writes.push([name, String(value)]); target.setProperty(name, value) }
          const value = Reflect.get(target, key)
          return typeof value === 'function' ? value.bind(target) : value
        },
        set: (target, key, value) => {
          writes.push([String(key), String(value)])
          return Reflect.set(target, key, value)
        },
      }),
    })
    return element
  }) as typeof document.createElement)
}

const definition = defineChart({ marks: [lineY([{ x: 1, y: 2 }, { x: 2, y: 3 }], { x: 'x', y: 'y' })], scales: { x: { scale: scaleLinear().domain([1, 2]) }, y: { scale: scaleLinear().domain([2, 3]) } } })

const reactWrites = (style: Record<string, string | number>) => {
  const writes: Array<Write> = []
  recording(writes)
  const root = createRoot(document.createElement('div'))
  flushSync(() => root.render(createElement('div', { style })))
  root.unmount()
  vi.restoreAllMocks()
  return writes
}

const portWrites = async (style: Record<string, string | number>) => {
  const writes: Array<Write> = []
  const { container } = render(<Chart definition={definition} ariaLabel="x" width={100} height={50} style={style} />)
  await act(async () => {})
  container.remove()
  recording(writes)
  const again = render(<Chart definition={definition} ariaLabel="x" width={100} height={50} style={style} />)
  await act(async () => {})
  again.container.remove()
  vi.restoreAllMocks()
  const names = new Set(Object.keys(style).map((name) => (name === 'float' ? 'cssFloat' : name)))
  return writes.filter(([name]) => names.has(name))
}

afterEach(() => vi.restoreAllMocks())

describe('style values that are a bare number or a string (React DOM is the original)', () => {
  const vendor = ['MozBoxFlex', 'msFlex', 'msGridRow', 'WebkitLineClamp', 'WebkitColumnCount', 'WebKitBoxFlexGroup']

  it('reads the unitless list from React DOM', () => {
    expect(reactNames.length).toBeGreaterThan(55)
    for (const name of vendor) expect(reactNames).toContain(name)
  })

  for (const [label, value] of [['2', 2], ['0', 0], ['2.5', 2.5], ['a string', ' 3 '], ['a px string', '4px']] as const) {
    it(`writes what React writes for ${label}, for every unitless name, the vendor forms and an ordinary one`, async () => {
      for (const name of [...reactNames, 'top', 'margin', 'width']) {
        const style = { [name]: value }
        expect({ name, writes: await portWrites(style) }).toEqual({ name, writes: reactWrites(style) })
      }
    })
  }

  it('writes custom properties and cssFloat as React does', async () => {
    for (const style of [{ '--n': 4 }, { '--n': '4' }, { cssFloat: 'left' }, { float: 'right' }]) {
      expect(await portWrites(style)).toEqual(reactWrites(style))
    }
  })
})

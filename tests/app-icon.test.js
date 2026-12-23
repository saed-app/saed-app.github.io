import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file) => readFileSync(file, 'utf8')

describe('أيقونة التطبيق', () => {
  const script = read('scripts/make-icons.mjs')
  const favicon = read('public/favicon.svg')

  it('أيقونة المتصفح من نفس رسم أيقونات التطبيق', () => {
    const paths = [...script.matchAll(/^const (?:SUPPORT|CHECK) = '(.+)'$/gm)].map((match) => match[1])
    expect(paths).toHaveLength(2)
    for (const path of paths) expect(favicon).toContain(path)
  })

  it('ألوانها من ألوان التطبيق', () => {
    const theme = read('src/styles/theme.css').toLowerCase()
    const colors = [...favicon.matchAll(/fill="(#\w{6})"/g)].map((match) => match[1].toLowerCase())
    expect(colors).toHaveLength(3)
    for (const color of colors) expect(theme).toContain(color)
  })
})

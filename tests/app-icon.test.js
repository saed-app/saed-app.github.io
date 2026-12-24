import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file) => readFileSync(file, 'utf8')

describe('أيقونة التطبيق', () => {
  const script = read('scripts/make-icons.mjs')
  const favicon = read('public/favicon.svg')

  it('أيقونة المتصفح من نفس رسم أيقونات التطبيق', () => {
    const shapes = [...script.matchAll(/^const (?:DOT|STROKE) = '(.+)'$/gm)].map((match) => match[1])
    expect(shapes).toHaveLength(2)
    for (const shape of shapes) expect(favicon).toContain(shape)
  })

  it('الشعار بجانب اسم «ساعد» من الرسم نفسه', () => {
    const brand = read('src/components/BrandName.jsx')
    expect(brand).toContain(script.match(/^const DOT = '(.+)'$/m)[1])
    expect(brand).toContain(script.match(/^const STROKE = '(d="[^"]+")/m)[1])
  })

  it('النقطة قريبة من الخط ولا تلمسه', () => {
    const [cx, cy, r] = favicon.match(/cx="(\d+)" cy="(\d+)" r="(\d+)"/).slice(1).map(Number)
    const [x1, y1, x2, y2, width] = favicon
      .match(/d="M(\d+) (\d+)L(\d+) (\d+)" stroke-width="(\d+)"/)
      .slice(1)
      .map(Number)
    const toLine = Math.abs((cx - x1) * (y2 - y1) - (cy - y1) * (x2 - x1)) / Math.hypot(x2 - x1, y2 - y1)
    const gap = toLine - r - width / 2
    expect(gap).toBeGreaterThan(4)
    expect(gap).toBeLessThan(6)
  })

  it('ألوانها من ألوان التطبيق', () => {
    const theme = read('src/styles/theme.css').toLowerCase()
    const colors = [...favicon.matchAll(/(?:fill|stroke)="(#\w{6})"/g)].map((match) => match[1].toLowerCase())
    expect(colors).toHaveLength(3)
    for (const color of colors) expect(theme).toContain(color)
  })
})

describe('وصول الأيقونة الجديدة لمن ثبّت التطبيق', () => {
  // Chrome لا يحدّث أيقونة التطبيق المثبت إلا إذا تغيّر رابطها، فرابطها يحمل بصمة الرسم نفسه
  it('رابط كل أيقونة يتغير مع تغير رسمها', async () => {
    const { manifestIcons } = await import('../scripts/manifest-icons.mjs')
    const icons = manifestIcons()
    expect(icons).toHaveLength(4)
    for (const { src } of icons) {
      const [file, mark] = src.split('?v=')
      expect(mark, file).toBe(createHash('sha256').update(readFileSync(`public/${file}`)).digest('hex').slice(0, 8))
    }
    expect(read('vite.config.js')).toContain('icons: manifestIcons()')
  })
})

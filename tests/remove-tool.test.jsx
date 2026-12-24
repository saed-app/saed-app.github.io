import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { clickButton, currentPath, readSaved, renderApp, save } from './helpers.jsx'

vi.mock('../src/tools/registry.js', () => import('./fixtures/registry.jsx'))

function onLaptop() {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ matches: query.includes('min-width: 1024px'), addEventListener() {}, removeEventListener() {} }))
}

describe('إزالة الأداة دون المرور بالمتجر', () => {
  it('من أسفل «ضبط»، وتبقى بياناتها، و«تراجع» يعيدها إلى مكانها', async () => {
    save('ready-data', ['عنصر'])
    await renderApp({ route: '/tool/ready/settings', tools: ['ready', 'soon'] })
    clickButton('إزالة الأداة')
    await waitFor(() => expect(currentPath()).toBe('/'))
    expect(readSaved('enabledTools')).toEqual(['soon'])
    expect(readSaved('ready-data')).toEqual(['عنصر'])
    clickButton('تراجع')
    await waitFor(() => expect(readSaved('enabledTools')).toEqual(['ready', 'soon']))
  })

  it('من عمود اللابتوب، دون الخروج من الصفحة المفتوحة', async () => {
    onLaptop()
    await renderApp({ route: '/tool/ready', tools: ['ready', 'soon'] })
    clickButton('إزالة أداة غير جاهزة')
    await waitFor(() => expect(readSaved('enabledTools')).toEqual(['ready']))
    expect(currentPath()).toBe('/tool/ready')
    expect(await screen.findByRole('status')).toBeTruthy()
  })

  it('«تراجع» لا يلغي ما أُزيل بعدها', async () => {
    onLaptop()
    await renderApp({ tools: ['ready', 'soon'] })
    clickButton('إزالة أداة جاهزة')
    clickButton('إزالة أداة غير جاهزة')
    clickButton('تراجع')
    await waitFor(() => expect(readSaved('enabledTools')).toEqual(['soon']))
  })
})

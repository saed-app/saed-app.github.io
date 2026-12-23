import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { clickButton, currentPath, readSaved, renderApp } from './helpers.jsx'

vi.mock('../src/tools/registry.js', () => import('./fixtures/registry.jsx'))

function useScreen(width) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: query.includes('min-width: 1024px') ? width >= 1024 : false,
    addEventListener() {},
    removeEventListener() {},
  }))
}

const nav = () => screen.queryByRole('complementary', { name: 'القائمة' })
const shell = () => document.querySelector('.app-shell')

describe('عمود القائمة على اللابتوب', () => {
  it('ظاهر تلقائياً بجانب التطبيق', async () => {
    useScreen(1440)
    await renderApp()
    expect(nav()).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'أهلاً بك' })).toBeTruthy()
  })

  it('زر الإغلاق يخفيه ويفتحه، ويُحفظ الاختيار', async () => {
    useScreen(1440)
    const { unmount } = await renderApp()
    clickButton('إغلاق القائمة')
    expect(nav()).toBeNull()
    expect(readSaved('settings').sidebarOpen).toBe(false)

    unmount()
    await renderApp()
    expect(nav()).toBeNull()

    clickButton('فتح القائمة')
    expect(nav()).toBeTruthy()
    expect(readSaved('settings').sidebarOpen).toBe(true)
  })

  it('الإعدادات تفتح بجانب العمود، والرجوع يعيد من الداخلية إلى القائمة ثم إلى التطبيق', async () => {
    useScreen(1440)
    await renderApp()
    clickButton('الإعدادات')
    expect(await screen.findByRole('heading', { name: 'الإعدادات' })).toBeTruthy()
    expect(nav()).toBeTruthy()
    expect(shell().hidden).toBe(true)
    clickButton('الدعم')
    expect(await screen.findByRole('heading', { name: 'الدعم' })).toBeTruthy()
    clickButton('رجوع')
    expect(await screen.findByRole('heading', { name: 'الإعدادات' })).toBeTruthy()
    clickButton('رجوع')
    await waitFor(() => expect(shell().hidden).toBe(false))
  })

  it('الانتقال من العمود والإعدادات مفتوحة يغلقها', async () => {
    useScreen(1440)
    await renderApp({ tools: ['ready'] })
    clickButton('الإعدادات')
    await screen.findByRole('heading', { name: 'الإعدادات' })
    clickButton('اليوم')
    await waitFor(() => expect(shell().hidden).toBe(false))
    clickButton('الإعدادات')
    await screen.findByRole('heading', { name: 'الإعدادات' })
    clickButton('أضف أداة')
    await waitFor(() => expect(currentPath()).toBe('/store'))
    expect(shell().hidden).toBe(false)
    expect(nav()).toBeTruthy()
  })
})

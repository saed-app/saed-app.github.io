import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { clickButton, currentPath, renderApp } from './helpers.jsx'

vi.mock('../src/tools/registry.js', () => import('./fixtures/registry.jsx'))

function useScreen(width) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: query.includes('min-width: 1024px') ? width >= 1024 : false,
    addEventListener() {},
    removeEventListener() {},
  }))
}

const barButtons = () =>
  screen.getByRole('navigation', { name: 'الشريط السفلي' }).querySelectorAll('button')
const shell = () => document.querySelector('.app-shell')

describe('اللابتوب', () => {
  it('عمود القائمة بدل الشريط السفلي، وفيه كل الأدوات', async () => {
    useScreen(1440)
    await renderApp({ tools: ['ready', 'soon'] })
    expect(screen.queryByRole('navigation', { name: 'الشريط السفلي' })).toBeNull()
    const inNav = (name) => within(screen.getByRole('complementary', { name: 'القائمة' })).getByRole('button', { name })
    fireEvent.click(inNav('أداة جاهزة'))
    expect(await screen.findByText('عدد الإضافات: 0')).toBeTruthy()
    fireEvent.click(inNav('أداة غير جاهزة'))
    expect(await screen.findByText('صفحة غير جاهزة')).toBeTruthy()
  })

  it('سطر الكتابة يبدأ عنصراً جديداً', async () => {
    useScreen(1440)
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    clickButton('عنصر جديد')
    expect(await screen.findByText('عدد الإضافات: 1')).toBeTruthy()
  })

  it('ضبط الأداة وتقريرها من عنوانها، والضغط مرة أخرى يعيد إليها', async () => {
    useScreen(1440)
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    clickButton('تقرير أداة جاهزة')
    expect(await screen.findByText('محتوى إحصائيات الأداة')).toBeTruthy()
    clickButton('ضبط أداة جاهزة')
    expect(await screen.findByText('محتوى إعدادات الأداة')).toBeTruthy()
    clickButton('ضبط أداة جاهزة')
    await waitFor(() => expect(currentPath()).toBe('/tool/ready'))
  })
})

describe('الجوال', () => {
  it('خمسة أزرار في الشريط السفلي داخل الأداة', async () => {
    useScreen(375)
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(barButtons()).toHaveLength(5)
  })

  it('صفحة الأداة دون عمود إعدادات، والإعدادات صفحة منفصلة', async () => {
    useScreen(375)
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(screen.queryByText('محتوى إعدادات الأداة')).toBeNull()
    clickButton('ضبط أداة جاهزة')
    expect(await screen.findByText('محتوى إعدادات الأداة')).toBeTruthy()
  })

  it('الإعدادات صفحة كاملة، والمتجر ليس فيها', async () => {
    useScreen(375)
    await renderApp()
    clickButton('الإعدادات')
    await screen.findByRole('heading', { name: 'الإعدادات' })
    expect(shell().hidden).toBe(true)
    expect(screen.queryByRole('button', { name: 'المتجر' })).toBeNull()
  })
})

import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { clickButton, renderApp } from './helpers.jsx'

vi.mock('../src/tools/registry.js', () => import('./fixtures/registry.jsx'))

function useScreen(width) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: query.includes('min-width: 1024px') ? width >= 1024 : false,
    addEventListener() {},
    removeEventListener() {},
  }))
}

const stateOf = (element) => element.querySelector('.state-icon').dataset.active
const button = (name) => screen.getByRole('button', { name })

// أيقونات الأدوات رسم واحد كما في النسخة الأولى، ولا تمتلئ عند الضغط ولا عند فتح الأداة
const toolIconIsPlain = (element) => {
  const tile = element.querySelector('.tool-tile')
  return tile.querySelector('.state-icon') === null && tile.querySelectorAll('svg').length === 1
}

describe('أيقونات الأدوات بلا امتلاء', () => {
  it('«أدواتي»: كل الأدوات برسم واحد', async () => {
    useScreen(375)
    await renderApp({ route: '/tools', tools: ['ready', 'soon'] })
    expect(toolIconIsPlain(button('أداة جاهزة'))).toBe(true)
    expect(toolIconIsPlain(button('أداة غير جاهزة'))).toBe(true)
  })

  it('عنوان صفحة الأداة والمتجر وصفحة التعريف برسم واحد', async () => {
    useScreen(375)
    const first = await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(toolIconIsPlain(document.querySelector('.page-header'))).toBe(true)
    first.unmount()
    const second = await renderApp({ route: '/store', tools: ['ready'] })
    expect(toolIconIsPlain(document.querySelector('.store-row'))).toBe(true)
    second.unmount()
    await renderApp({ route: '/store/ready', tools: ['ready'] })
    expect(toolIconIsPlain(document.querySelector('.store-hero'))).toBe(true)
  })
})

describe('حالتا أيقونات الواجهة', () => {
  it('الزر المضاء هو المكان المفتوح وحده', async () => {
    useScreen(375)
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(stateOf(button('أدواتي'))).toBe('true')
    expect(stateOf(button('ضبط أداة جاهزة'))).toBe('false')
    clickButton('ضبط أداة جاهزة')
    await waitFor(() => expect(stateOf(button('ضبط أداة جاهزة'))).toBe('true'))
    expect(stateOf(button('أدواتي'))).toBe('false')
    expect(stateOf(button('حصيلة أداة جاهزة'))).toBe('false')
  })

  it('«حصيلة» مضاءة في صفحتها', async () => {
    useScreen(375)
    await renderApp({ route: '/tool/ready/stats', tools: ['ready'] })
    expect(stateOf(button('حصيلة أداة جاهزة'))).toBe('true')
  })

  it('اللابتوب: المكان المفتوح معلَّم في العمود وفي عنوان الأداة', async () => {
    useScreen(1440)
    await renderApp({ route: '/tool/ready/stats', tools: ['ready'] })
    expect(button('أداة جاهزة').getAttribute('aria-current')).toBe('page')
    expect(button('حصيلة أداة جاهزة').getAttribute('aria-current')).toBe('page')
    expect(button('ضبط أداة جاهزة').getAttribute('aria-current')).toBeNull()
  })
})

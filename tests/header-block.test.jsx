import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { addDays, toDay } from '../src/core/dates.js'
import { setNumerals } from '../src/core/numerals.js'
import { countOf, formatNumber, parseNumber, WORDS } from '../src/core/words.js'
import { tools } from '../src/tools/registry.js'
import { readSaved, renderApp, save } from './helpers.jsx'

const today = toDay()
const now = Date.now()
const task = (id, places, more) => ({ id, text: 'مهمة', note: '', day: today, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, in: places, ...more })
const due = (id, more) => ({ id, kind: 'in', who: 'العميل', amount: 1650, day: today, note: '', project: null, payments: [], setAt: 1, ...more })

// شيء في كل أداة، ولا رقم فيما كتبه المستخدم
function fillEverything() {
  const everywhere = { tasks: {}, matrix: { spot: 'do', at: 1 }, kanban: { spot: 'todo', at: 1 }, plan135: { spot: 'big', at: 1, day: today }, effort: { spot: 'quick', at: 1 }, projects: { spot: 'p' }, dayplan: { spot: 'top', day: today }, frog: {} }
  save('tool:tasks', { items: [task('a', everywhere), task('b', everywhere, { day: addDays(today, -3) }), task('c', everywhere, { doneAt: now }), task('d', everywhere, { time: '09:30', day: addDays(today, 12) })] })
  save('tool:projects', { items: [{ id: 'p', title: 'مشروع', state: 'active', day: addDays(today, 20), note: '', createdAt: 1 }] })
  save('tool:dues', { items: [due('a'), due('b', { kind: 'out', amount: 800.5, payments: [{ id: 'x', amount: 100, day: today }], day: addDays(today, -9) })] })
  save('tool:expenses', { budget: 5000, items: [{ id: 'a', amount: 1200, category: 'أخرى', note: '', day: today, createdAt: 1 }, { id: 'b', kind: 'in', amount: 3000, category: 'أخرى', note: '', day: today, createdAt: 2 }] })
  save('tool:renewals', { items: [{ id: 'a', title: 'الرخصة', category: 'رخصة', day: addDays(today, 10), months: 12, before: 30, amount: 1200, note: '', project: null, setAt: 1, history: [{ id: 'h', day: today, until: addDays(today, 10), amount: 900 }] }] })
  save('tool:contacts', { items: [{ id: 'a', name: 'أحمد', company: '', phone: '', email: '', note: '', last: addDays(today, -40), stage: 'new', next: today }] })
  save('tool:appointments', { items: [{ id: 'a', title: 'البنك', day: addDays(today, 1), time: '10:30', place: '', note: '', before: 60, setAt: 1 }, { id: 'b', title: 'اجتماع', day: today, time: '23:59', place: '', note: '', before: 60, setAt: 1 }] })
  save('tool:reminders', { items: [{ id: 'a', text: 'اتصل', day: today, time: '23:58', repeat: null, setAt: now, doneAt: null }] })
  save('tool:countdown', { items: [{ id: 'a', title: 'التسليم', day: addDays(today, 15), before: 7, setAt: 1 }] })
  save('tool:waiting', { items: [{ id: 'a', what: 'العقد', who: 'سعد', day: today, since: addDays(today, -5), asked: 3, doneDay: null, setAt: 1 }] })
  save('tool:habits', { habits: [{ id: 'a', name: 'المشي', days: [0, 1, 2, 3, 4, 5, 6], time: '18:00', since: addDays(today, -9), setAt: now }], log: { a: { [today]: true, [addDays(today, -1)]: true, [addDays(today, -2)]: true } } })
  save('tool:goals', { items: [{ id: 'a', title: 'هدف', deadline: addDays(today, 30), since: today, doneDay: null, steps: [{ id: 's', text: 'خطوة', doneDay: today }, { id: 't', text: 'خطوة', doneDay: null }] }] })
  save('tool:focus', { sessions: [{ id: 'a', at: now, minutes: 45 }] })
  save('tool:pomodoro', { sessions: [{ id: 'a', at: now, minutes: 25 }] })
  save('tool:timelog', { items: [{ id: 'a', name: 'تصميم', day: today, at: now, minutes: 95 }] })
  save('tool:timeblock', { items: [{ id: 'a', day: today, title: 'كتابة', kind: 'deep', from: '22:00', to: '23:59', setAt: now }] })
  save('tool:timetable', { items: [{ id: 'a', title: 'دوام', place: '', days: [0, 1, 2, 3, 4, 5, 6], from: '09:00', to: '10:30' }] })
  save('tool:wins', { items: [{ id: 'a', text: 'إنجاز', impact: '', type: null, day: today, taskId: null }] })
  save('tool:meetings', { items: [{ id: 'a', title: 'اجتماع', day: today, who: '', agenda: '', notes: '', decisions: [{ id: 'd', text: 'قرار' }], actions: [], createdAt: 1 }] })
  save('tool:inbox', { items: [{ id: 'a', text: 'فكرة', at: now }, { id: 'b', text: 'فكرة', at: now }], sorted: { done: 4 } })
  save('tool:lists', { items: [{ id: 'a', title: 'قائمة', createdAt: 1, rows: [{ id: 'r', text: 'بند', done: true }, { id: 's', text: 'بند', done: false }] }] })
  save('tool:checklists', { openId: 'a', items: [{ id: 'a', title: 'إجراء', createdAt: 1, steps: [{ id: 'r', text: 'خطوة' }, { id: 's', text: 'خطوة' }], checked: ['r'], runs: [now] }] })
  save('tool:decision', { openId: 'a', items: [{ id: 'a', title: 'قرار', createdAt: 1, options: [{ id: 'o', text: 'أول' }, { id: 'q', text: 'ثان' }], criteria: [{ id: 'c', text: 'السعر', weight: 2 }], scores: { 'o:c': 4, 'q:c': 2 }, chosen: null, reason: '', decidedAt: null }] })
  save('tool:notes', { notes: [{ id: 'a', text: 'ملاحظة', category: null, pinned: false, createdAt: now, updatedAt: now }] })
  save('tool:calculator', { text: '', history: [{ id: 'a', at: now, text: '1200×2', value: 2400.5 }], tax: 15 })
}

// ما يراه المستخدم من نص، دون الخانات التي يكتب فيها. واسم «خطة 1-3-5» ورقم الإصدار يبقيان كما هما
function latinLeft() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const found = []
  while (walker.nextNode()) {
    const { parentElement, textContent } = walker.currentNode
    if (/\d/.test(textContent.replace('1-3-5', '')) && !parentElement.closest('option, textarea, [data-testid], .settings-version')) found.push(`${parentElement.className || parentElement.tagName}: ${textContent}`)
  }
  return found
}

describe('كتلة العنوان', () => {
  it('أهم معلومة في الأداة تظهر كبيرة، وتحتها ما يشرحها', async () => {
    save('tool:dues', { items: [due('a'), due('b', { kind: 'out', amount: 800 })] })
    await renderApp({ tools: ['dues'], route: '/tool/dues' })
    await waitFor(() => expect(document.querySelector('.head-big').textContent).toBe('1,650 ريال'))
    expect(document.querySelector('.head-note').textContent).toBe('لك عند غيرك، وعليك 800 ريال')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('المستحقات')
  })

  it('الأداة الفارغة عنوانها اسمها فقط، ولا يتعطل فتح أي أداة', async () => {
    for (const tool of tools) {
      const { unmount } = await renderApp({ tools: [tool.id], route: `/tool/${tool.id}` })
      expect(screen.getByRole('heading', { level: 1 }).textContent, tool.id).toBe(tool.name)
      expect(document.querySelector('.head-big'), tool.id).toBeNull()
      unmount()
    }
  })

  it('كل وضع له معلومته', async () => {
    save('profiles', { dues: { main: 'المحل', active: null, list: [{ id: 'k1', name: 'البيت' }] } })
    save('tool:dues', { items: [due('a')] })
    save('tool:dues@k1', { items: [due('b', { amount: 70 })] })
    await renderApp({ tools: ['dues'], route: '/tool/dues' })
    fireEvent.click(await screen.findByRole('button', { name: 'البيت' }))
    await waitFor(() => expect(document.querySelector('.head-big').textContent).toBe('70 ريال'))
  })

  it('الرئيسية تجمع ما على المستخدم اليوم، والمهمة المشتركة تُحسب مرة واحدة', async () => {
    const shared = { tasks: {}, matrix: { spot: 'do', at: 1 } }
    save('tool:tasks', { items: ['a', 'b', 'c'].map((id) => task(id, shared)) })
    save('tool:dues', { items: [due('a'), due('b')] })
    await renderApp({ tools: ['tasks', 'matrix', 'dues'] })
    await waitFor(() => expect(document.querySelector('.today-line').textContent).toBe('عندك 3 مهام ودفعتان'))
  })

  it('الضغط على التاريخ يبدله بين هجري وميلادي ويُحفظ', async () => {
    await renderApp({ tools: ['notes'] })
    const date = document.querySelector('.today-date')
    const hijri = date.textContent
    fireEvent.click(date)
    expect(date.textContent).toContain(String(new Date().getFullYear()))
    await waitFor(() => expect(readSaved('settings').homeDate).toBe('gregorian'))
    fireEvent.click(date)
    expect(date.textContent).toBe(hijri)
  })
})

describe('ترس الإعدادات في سطر العنوان', () => {
  it('في الرئيسية وشاشة البداية بجانب العنوان، والشريط العلوي للاسم وزر الرجوع فقط', async () => {
    const { unmount } = await renderApp()
    expect(screen.getByRole('button', { name: 'الإعدادات' }).closest('.page-header')).toBeTruthy()
    expect(document.querySelector('.topbar button')).toBeNull()
    unmount()
    await renderApp({ tools: ['notes'] })
    fireEvent.click(screen.getByRole('button', { name: 'الإعدادات' }))
    expect(await screen.findByRole('heading', { name: 'الإعدادات' })).toBeTruthy()
  })
})

describe('شكل الأرقام', () => {
  it('الأعداد والمبالغ بالشكل المختار، وما يُكتب بأي شكل يُحسب', () => {
    setNumerals('arabic')
    expect(countOf(3, WORDS.task)).toBe('٣ مهام')
    expect(formatNumber(1650.5)).toBe('١٬٦٥٠٫٥')
    expect(parseNumber(formatNumber(1650.5))).toBe(1650.5)
    setNumerals('latin')
    expect(formatNumber(1650.5)).toBe('1,650.5')
  })

  it('يُختار من إعدادات المظهر ويُحفظ', async () => {
    await renderApp({ tools: ['notes'] })
    fireEvent.click(screen.getByRole('button', { name: 'الإعدادات' }))
    fireEvent.click(screen.getByRole('button', { name: /المظهر/ }))
    fireEvent.change(screen.getByRole('combobox', { name: 'شكل الأرقام' }), { target: { value: 'arabic' } })
    await waitFor(() => expect(readSaved('settings').numerals).toBe('arabic'))
    expect(document.querySelector('.today-date').textContent).toMatch(/[٠-٩]/)
    expect(document.querySelector('.today-date').textContent).not.toMatch(/\d/)
  })

  const pages = [['الرئيسية', '/'], ['المتجر', '/store'], ['تقرير اليوم', '/stats']]
  for (const tool of tools) {
    pages.push([tool.name, `/tool/${tool.id}`], [`تقرير ${tool.name}`, `/tool/${tool.id}/stats`], [`ضبط ${tool.name}`, `/tool/${tool.id}/settings`], [`تعريف ${tool.name}`, `/store/${tool.id}`])
  }
  it.each(pages)('لا يبقى رقم 123 مع اختيار ١٢٣: %s', async (name, route) => {
    fillEverything()
    await renderApp({ tools: tools.map((tool) => tool.id), route, settings: { numerals: 'arabic' } })
    await waitFor(() => expect(document.querySelector('.page')).toBeTruthy())
    expect(latinLeft()).toEqual([])
  })
})

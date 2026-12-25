import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { addDays, toDay } from '../src/core/dates.js'
import { currentPath, readSaved, renderApp, save } from './helpers.jsx'

const today = toDay()
const task = (id, day, more) => ({ id, text: id, note: '', day, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, ...more })

function screenOf(laptop) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ matches: laptop && query.includes('min-width: 1024px'), addEventListener() {}, removeEventListener() {} }))
}

beforeEach(() => {
  save('tool:tasks', { items: [task('مهمة اليوم', today), task('مهمة قادمة', addDays(today, 3)), task('مهمة بلا يوم', null), task('مهمة المصفوفة', addDays(today, 1), { in: { matrix: { spot: 'do' } } })] })
  save('tool:dues', { items: [{ id: 'd', kind: 'out', who: 'المطبعة', amount: 450, day: addDays(today, 4), note: '', project: null, payments: [], setAt: 1 }] })
})

describe('مساحة اللابتوب', () => {
  it('الرئيسية: المال بجانب اليوم، ومعه أدواته إن لم يكن له مشروع، ولا أيام قادمة', async () => {
    screenOf(true)
    await renderApp({ tools: ['tasks', 'dues'] })
    const money = await screen.findByRole('region', { name: 'المال' })
    expect(within(money).getByText('بقي عليك').parentElement.textContent).toContain('450 ريال')
    expect(within(money).queryByText('بقي لك')).toBeNull()
    const tools = screen.getByRole('region', { name: 'أدواتك' })
    expect(within(tools).getByText('المهام')).toBeTruthy()
    expect(within(tools).queryByText('المستحقات')).toBeNull()
    expect(screen.queryByText('الأيام القادمة')).toBeNull()
    fireEvent.click(within(money).getByText('بقي عليك'))
    await waitFor(() => expect(currentPath()).toBe('/tool/dues'))
  })

  it('الرئيسية: المشاريع الجارية بتقدمها، والأقرب تسليماً أولاً، والضغط يفتح المشروع نفسه', async () => {
    screenOf(true)
    const project = (id, title, day, state = 'active') => ({ id, title, day, state, note: '', createdAt: 1 })
    save('tool:projects', { items: [project('p1', 'فيديو الافتتاح', addDays(today, 9)), project('p2', 'هوية المقهى', addDays(today, 2)), project('p3', 'مشروع قديم', null, 'done')] })
    const step = (id, more) => task(id, null, { in: { projects: { spot: 'p2', at: 1 } }, ...more })
    save('tool:tasks', { items: [step('الشعار', { doneAt: Date.now() }), step('الألوان')] })
    await renderApp({ tools: ['projects', 'dues'] })
    const side = await screen.findByRole('region', { name: 'مشاريعك' })
    expect(within(side).getAllByRole('button').map((row) => row.textContent)).toEqual(['هوية المقهى50%', 'فيديو الافتتاحبلا خطوات'])
    // عنده مشاريع ومال، فلا حاجة لقائمة الأدوات
    expect(screen.queryByRole('region', { name: 'أدواتك' })).toBeNull()
    fireEvent.click(within(side).getByText('هوية المقهى'))
    await waitFor(() => expect(currentPath()).toBe('/tool/projects'))
    expect((await screen.findByLabelText('اسم المشروع')).value).toBe('هوية المقهى')
  })

  it('الرئيسية: المصروفات تعرض دخل الشهر وما صُرف فيه فقط', async () => {
    screenOf(true)
    const row = (id, amount, day, kind) => ({ id, amount, day, kind, category: 'أخرى', note: '', createdAt: 1 })
    save('tool:expenses', { items: [row('a', 120, today, 'out'), row('b', 900, today, 'in'), row('c', 70, addDays(today, -70), 'out')] })
    await renderApp({ tools: ['expenses'] })
    const money = await screen.findByRole('region', { name: 'المال' })
    expect(within(money).getAllByRole('button').map((item) => item.textContent)).toEqual(['دخلك هذا الشهر900 ريال', 'صرفت هذا الشهر120 ريال'])
  })

  it('المهام: الأقسام ظاهرة معاً، والسحب بينها ينقل الموعد', async () => {
    screenOf(true)
    await renderApp({ route: '/tool/tasks', tools: ['tasks'] })
    const next = await screen.findByRole('region', { name: 'القادمة' })
    expect(within(next).getByText('مهمة قادمة')).toBeTruthy()
    expect(within(screen.getByRole('region', { name: 'بلا موعد' })).getByText('مهمة بلا يوم')).toBeTruthy()
    fireEvent.drop(next, { dataTransfer: { getData: () => 'مهمة اليوم' } })
    await waitFor(() => expect(readSaved('tool:tasks').items[0].day).toBe(addDays(today, 1)))
  })

  it('الأداة التي لا تملأ العرض يظهر تقريرها بجانبها', async () => {
    screenOf(true)
    await renderApp({ route: '/tool/pomodoro', tools: ['pomodoro'] })
    expect(await screen.findByText('دقائق اليوم')).toBeTruthy()
  })

  it('الجوال كما هو: لا عمود بجانب اليوم في الرئيسية، ولا تقرير بجانب الأداة', async () => {
    screenOf(false)
    const { unmount } = await renderApp({ tools: ['tasks', 'dues'] })
    await screen.findByText('مهمة اليوم')
    expect(screen.queryByRole('region', { name: 'المال' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'أدواتك' })).toBeNull()
    unmount()
    await renderApp({ route: '/tool/pomodoro', tools: ['pomodoro'] })
    await screen.findByRole('button', { name: 'ابدأ' })
    expect(screen.queryByText('دقائق اليوم')).toBeNull()
  })
})

describe('المصروفات على اللابتوب', () => {
  it('تقرير الشهر بجانب القائمة، واختيار الشهر واحد للاثنين', async () => {
    screenOf(true)
    save('tool:expenses', { items: [{ id: 'a', amount: 320, category: 'أخرى', note: 'شحن', day: today, createdAt: 1 }] })
    await renderApp({ route: '/tool/expenses', tools: ['expenses'] })
    const side = await screen.findByRole('region', { name: 'تقرير الشهر' })
    expect(within(side).getByText('عدد المصروفات').parentElement.textContent).toContain('1')
    expect(screen.getByText('شحن')).toBeTruthy()
    expect(document.querySelectorAll('.month-nav')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'الشهر السابق' }))
    await waitFor(() => expect(within(side).getByText('عدد المصروفات').parentElement.textContent).toContain('0'))
  })
})

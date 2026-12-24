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
  it('الرئيسية: الأيام القادمة بجانب اليوم، والضغط يفتح الأداة', async () => {
    screenOf(true)
    await renderApp({ tools: ['tasks', 'dues'] })
    const side = await screen.findByRole('region', { name: 'الأيام القادمة' })
    expect(within(side).getByText('مهمة قادمة')).toBeTruthy()
    expect(within(side).getByText('عليك 450 ريال')).toBeTruthy()
    expect(within(side).queryByText('مهمة اليوم')).toBeNull()
    expect(within(side).queryByText('مهمة المصفوفة')).toBeNull()
    fireEvent.click(within(side).getByText('المطبعة'))
    await waitFor(() => expect(currentPath()).toBe('/tool/dues'))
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

  it('الجوال كما هو: لا أيام قادمة في الرئيسية، ولا تقرير بجانب الأداة', async () => {
    screenOf(false)
    const { unmount } = await renderApp({ tools: ['tasks', 'dues'] })
    await screen.findByText('مهمة اليوم')
    expect(screen.queryByText('الأيام القادمة')).toBeNull()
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

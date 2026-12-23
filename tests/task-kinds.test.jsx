import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { addDays, toDay } from '../src/core/dates.js'
import { isResting, tasksFrom } from '../src/core/taskPlaces.js'
import { completeTask, groupTasks, reopenTask, saveTask, emptyTask, undoComplete } from '../src/tools/tasks/logic.js'
import { projectTasks } from '../src/tools/projects/views.jsx'
import { clickButton, readSaved, renderApp, save } from './helpers.jsx'

const TODAY = '2026-12-24'
const TOMORROW = '2026-12-25'
const task = (id, text, places, more) => ({ id, text, note: '', day: null, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, in: places, ...more })
const all = () => readSaved('tool:tasks').items
const saved = (id) => all().find((item) => item.id === id)

describe('المهمة الثابتة', () => {
  const fixed = task('a', 'راجع البريد', { tasks: {}, plan135: { spot: 'small', day: '2026-12-20', at: 1 } }, { fixed: true })

  it('تظهر في اليوم دون تأخر، وتختفي بعد إنجازها، وترجع غداً', () => {
    expect(groupTasks([fixed], TODAY)).toMatchObject({ late: [], today: [{ id: 'a' }], someday: [] })
    const items = completeTask([fixed], 'a', TODAY)
    expect(items).toHaveLength(2)
    expect(groupTasks(items, TODAY)).toMatchObject({ today: [], done: [{ of: 'a' }] })
    expect(items[1].in.plan135.day).toBe(TODAY)
    expect(isResting(items[0], TODAY)).toBe(true)
    expect(groupTasks(items, TOMORROW).today).toHaveLength(1)
    expect(groupTasks(items, addDays(TODAY, 9)).late).toHaveLength(0)
  })

  it('التراجع يعيدها، وإلغاء إنجاز قديم يحذف نسخته فقط', () => {
    const once = completeTask([fixed], 'a', TODAY)
    expect(groupTasks(undoComplete(once, 'a'), TODAY).today).toHaveLength(1)
    expect(reopenTask(once, once[1].id)).toHaveLength(1)
    const old = { ...once[1], id: 'old' }
    const kept = reopenTask([once[0], old, once[1]], 'old')
    expect(kept.map((item) => item.id)).toEqual(['a', once[1].id])
    expect(isResting(kept[0], TODAY)).toBe(true)
  })

  it('لا يبقى لها موعد ولا تكرار بتاريخ', () => {
    expect(saveTask([], { ...emptyTask(), text: 'أ', fixed: true, day: TODAY, time: '09:00', repeat: 'daily' }, TODAY)[0]).toMatchObject({ fixed: true, day: null, time: null, repeat: null })
  })

  it('لا تُقترح لأداة أخرى إذا أُنجزت اليوم، ولا تُحسب من تقدم المشروع', () => {
    const source = { id: 'tasks', holdsTasks: {} }
    expect(tasksFrom([fixed], source, 'matrix', TODAY)).toHaveLength(1)
    expect(tasksFrom(completeTask([fixed], 'a', TODAY), source, 'matrix', TODAY)).toHaveLength(0)
    const items = [{ id: 'x', fixed: true, doneAt: null }, { id: 'y', doneAt: null }, { id: 'z', doneAt: 1 }]
    const place = Object.fromEntries(items.map((item, at) => [item.id, { spot: 'p', at }]))
    expect(projectTasks(items, place, 'p')).toMatchObject({ done: 1, total: 2, next: { id: 'y' } })
  })

  it('إلغاء نسخة مهمة متكررة لا يكرر المهمة', () => {
    const daily = task('d', 'تقرير', undefined, { day: TODAY, repeat: 'daily', repeatFrom: TODAY })
    const items = completeTask([daily], 'd', TODAY)
    expect(reopenTask(items, items[1].id)).toMatchObject([{ id: 'd', day: TODAY }])
  })

  it('تُختار من نافذة «المهام»، واختيار موعد يلغيها', async () => {
    save('tool:tasks', { items: [task('a', 'راجع البريد', { tasks: {} }, { day: toDay(), time: '23:59' })] })
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    fireEvent.click(await screen.findByText('راجع البريد'))
    clickButton('خيارات أكثر')
    fireEvent.click(within(screen.getByRole('group', { name: 'التكرار' })).getByText('كل يوم بلا موعد'))
    clickButton('حفظ')
    expect(saved('a')).toMatchObject({ fixed: true, day: null, time: null })
    fireEvent.click(screen.getByText('راجع البريد'))
    clickButton('خيارات أكثر')
    fireEvent.click(within(screen.getByRole('group', { name: 'التكرار' })).getByText('كل أسبوع'))
    clickButton('حفظ')
    expect(saved('a')).toMatchObject({ fixed: false, day: toDay(), repeat: 'weekly' })
  })

  it('في خطة 1-3-5: لا تُعد من خطة سابقة، ولا تُحسب مرتين بعد إنجازها', async () => {
    save('tool:tasks', { items: [task('a', 'راجع البريد', { plan135: { spot: 'big', day: addDays(toDay(), -3), at: 1 } }, { fixed: true })] })
    await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز راجع البريد' }))
    expect(screen.queryByText('راجع البريد')).toBeNull()
    expect(screen.queryByText(/بقي من خطة سابقة/)).toBeNull()
    const big = screen.getByRole('region', { name: 'كبيرة' })
    expect(within(big).getByText('1/1')).toBeTruthy()
    expect(within(big).getByText('أنجزت مهمة واحدة')).toBeTruthy()
  })
})

describe('المنجزة تختفي وتبقى في التقرير', () => {
  it.each([
    ['tasks', {}],
    ['matrix', { spot: 'do', at: 1 }],
    ['effort', { spot: 'quick', at: 1 }],
    ['plan135', { spot: 'big', day: toDay(), at: 1 }],
    ['frog', { at: 1 }],
    ['dayplan', { spot: 'rest', day: toDay(), at: 1 }],
  ])('%s', async (id, place) => {
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { [id]: place }, { day: toDay() })] })
    const { unmount } = await renderApp({ tools: [id], route: `/tool/${id}` })
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز أرسل العقد' }))
    expect(screen.queryByText('أرسل العقد')).toBeNull()
    unmount()
    await renderApp({ tools: [id], route: `/tool/${id}/stats` })
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز أرسل العقد' }))
    expect(saved('a').doneAt).toBeNull()
  })

  it('لوحة العمل تبقيها في «تمت»', async () => {
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { kanban: { spot: 'doing', at: 1 } })] })
    await renderApp({ tools: ['kanban'], route: '/tool/kanban' })
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز أرسل العقد' }))
    expect(within(screen.getByRole('region', { name: 'تمت' })).getByText('أرسل العقد')).toBeTruthy()
  })

  it('المشاريع: تختفي الخطوة ويبقى تقدم المشروع، وحذفه يأخذ الثابتة التي أُنجزت اليوم', async () => {
    save('tool:projects', { items: [{ id: 'p', title: 'الموقع', day: null, state: 'active', note: '' }], openId: 'p' })
    save('tool:tasks', { items: [task('a', 'صمم الشعار', { projects: { spot: 'p', at: 1 } }), task('f', 'تابع الفريق', { projects: { spot: 'p', at: 2 } }, { fixed: true, doneOn: toDay() })] })
    await renderApp({ tools: ['projects'], route: '/tool/projects' })
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز صمم الشعار' }))
    expect(screen.queryByText('صمم الشعار')).toBeNull()
    expect(screen.getByText('1 من مهمة واحدة')).toBeTruthy()
    clickButton('حذف')
    expect(all()).toEqual([])
  })

  it('خيار «إظهار المنجزة» يبقيها في مكانها', async () => {
    save('tool:matrix', { keepDone: true })
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { matrix: { spot: 'do', at: 1 } })] })
    await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز أرسل العقد' }))
    expect(screen.getByText('أرسل العقد')).toBeTruthy()
  })
})

describe('زر «أرسلها إلى»', () => {
  const dialog = () => within(screen.getByRole('dialog', { name: 'أرسلها إلى أداة أخرى' }))

  it.each([
    ['tasks', {}],
    ['effort', { spot: 'quick', at: 1 }],
    ['frog', { at: 1 }],
    ['dayplan', { spot: 'rest', day: toDay(), at: 1 }],
  ])('%s: تبقى هنا وتظهر هناك، والتراجع يعيدها', async (id, place) => {
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { [id]: place }, { day: toDay() })] })
    await renderApp({ tools: [id, 'matrix', 'kanban'], route: `/tool/${id}` })
    fireEvent.click(await screen.findByRole('button', { name: 'أرسل أرسل العقد إلى أداة أخرى' }))
    expect(dialog().getByRole('button', { name: 'أرسلها' }).disabled).toBe(true)
    fireEvent.click(dialog().getByText('مصفوفة أيزنهاور'))
    fireEvent.click(dialog().getByRole('button', { name: 'أرسلها' }))
    expect(Object.keys(saved('a').in)).toEqual([id, 'matrix'])
    clickButton('تراجع')
    expect(Object.keys(saved('a').in)).toEqual([id])
  })

  it('تنتقل: تخرج من هنا، وننبه إلى توقف التذكير', async () => {
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { tasks: {} }, { day: toDay(), time: '23:59' })] })
    await renderApp({ tools: ['tasks', 'matrix'], route: '/tool/tasks' })
    fireEvent.click(await screen.findByRole('button', { name: 'أرسل أرسل العقد إلى أداة أخرى' }))
    fireEvent.click(dialog().getByText('تخرج منها'))
    expect(dialog().getByText(/سيتوقف تذكيرها/)).toBeTruthy()
    fireEvent.click(dialog().getByRole('button', { name: 'أرسلها' }))
    expect(Object.keys(saved('a').in)).toEqual(['matrix'])
    expect(screen.queryByText('أرسل العقد')).toBeNull()
    clickButton('تراجع')
    expect(saved('a')).toMatchObject({ time: '23:59', in: { tasks: {} } })
  })

  it('لا يظهر الزر لمن عنده أداة مهام واحدة', async () => {
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { matrix: { spot: 'do', at: 1 } })] })
    await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    await screen.findByText('أرسل العقد')
    expect(screen.queryByRole('button', { name: 'أرسل أرسل العقد إلى أداة أخرى' })).toBeNull()
  })

  it('ويظهر إذا كان لأداته وضعان، فيرسلها من وضع إلى وضع', async () => {
    save('tool:tasks', { items: [task('a', 'أرسل العقد', { matrix: { spot: 'do', at: 1 } })] })
    save('profiles', { matrix: { main: 'الشركة', active: null, list: [{ id: 'k1', name: 'المتجر' }] } })
    await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'أرسل أرسل العقد إلى أداة أخرى' }))
    fireEvent.click(dialog().getByRole('button', { name: 'أرسلها' }))
    expect(Object.keys(saved('a').in)).toEqual(['matrix', 'matrix@k1'])
  })
})

import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { toDay } from '../src/core/dates.js'
import { projectOf, setPlaces } from '../src/core/taskPlaces.js'
import { DATA as FOCUS, forProject as focusFor, stop } from '../src/tools/focus/logic.js'
import { DATA as POMODORO, finishIfDue } from '../src/tools/pomodoro/logic.js'
import { totals } from '../src/tools/projects/views.jsx'
import { stopRun } from '../src/tools/timelog/views.jsx'
import { clickButton, currentPath, readSaved, renderApp, save } from './helpers.jsx'

const task = (id, text, places, more) => ({ id, text, note: '', day: null, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, in: places, ...more })
const saved = (id) => readSaved('tool:tasks').items.find((item) => item.id === id)
const project = (id, title, state = 'active') => ({ id, title, state, day: null, note: '', createdAt: 1 })
const withProjects = (openId = null) => save('tool:projects', { items: [project('p', 'الموقع'), project('q', 'المعرض'), project('z', 'قديم', 'done')], openId })
const note = (id, text, more) => ({ id, text, category: null, pinned: false, createdAt: 1, updatedAt: Date.now(), ...more })
const expense = (id, amount, more) => ({ id, amount, category: 'أخرى', note: '', day: toDay(), createdAt: 1, ...more })
const choose = async (value, label = 'المشروع') => fireEvent.change(await screen.findByRole('combobox', { name: label }), { target: { value } })

describe('المنطق', () => {
  it('مشروع المهمة مكانها في أداة المشاريع، وتغييره لا يمس أماكنها الأخرى', () => {
    const one = setPlaces([task('a', 'أ', { tasks: {} })], 'a', { where: ['tasks', 'projects'], project: 'p' })
    expect(projectOf(one[0])).toBe('p')
    const two = setPlaces(one, 'a', { where: ['tasks', 'projects@k'], project: 'q' })
    expect(two[0].in).toMatchObject({ tasks: {}, 'projects@k': { spot: 'q' } })
    expect(two[0].in.projects).toBeUndefined()
    expect(projectOf(setPlaces(two, 'a', { where: ['tasks'], project: null })[0])).toBeNull()
  })

  it('الجلسات تُسجل في المشروع المختار، ومن دونه تبقى كما كانت', () => {
    const run = { startedAt: 1, before: 0, length: null }
    const data = { ...FOCUS.defaults, ...stop({ ...FOCUS.defaults, run, project: 'p' }, 600001) }
    expect(focusFor(data, 'p')).toEqual({ minutes: 10 })
    expect('project' in stop({ ...FOCUS.defaults, run }, 600001).sessions[0]).toBe(false)
    const timer = { mode: 'work', endsAt: 5, left: null, length: 1500000, round: 1 }
    expect(finishIfDue({ ...POMODORO.defaults, project: 'p', timer }, 10).sessions[0]).toMatchObject({ minutes: 25, project: 'p' })
    expect(stopRun({ run: { name: 'تصميم', startedAt: 0, project: 'p' }, items: [], round: 1 }, 600000).items[0]).toMatchObject({ minutes: 10, project: 'p' })
  })

  it('المجموع يفصل العملات المختلفة', () => {
    const part = (amount, currency, minutes = 0) => ({ amount, currency, minutes })
    expect(totals([part(0.1, 'ريال', 20), part(0.2, 'ريال', 10), part(5, 'دولار')])).toEqual({ minutes: 30, money: [{ currency: 'ريال', amount: 0.3 }, { currency: 'دولار', amount: 5 }] })
  })
})

describe('خانة المشروع', () => {
  it('لا تظهر لمن لم يضف أداة المشاريع، ولا لمن لا مشروع عنده', async () => {
    withProjects()
    const { unmount } = await renderApp({ tools: ['notes'], route: '/tool/notes' })
    fireEvent.click(await screen.findByRole('button', { name: /ملاحظة|اكتب/ }))
    expect(await screen.findByLabelText('نص الملاحظة')).toBeTruthy()
    expect(screen.queryByRole('combobox', { name: 'المشروع' })).toBeNull()
    unmount()
  })

  it('المهمة: تختار مشروعها فتظهر في صفحته وتبقى في مكانها، ثم تُلغيه', async () => {
    withProjects()
    save('tool:tasks', { items: [task('a', 'العقد', { tasks: {} }, { day: toDay() })] })
    await renderApp({ tools: ['tasks', 'projects'], route: '/tool/tasks' })
    fireEvent.click(await screen.findByText('العقد'))
    clickButton('خيارات أكثر')
    const select = await screen.findByRole('combobox', { name: 'المشروع' })
    expect(within(select).queryByText('قديم')).toBeNull()
    await choose('p')
    clickButton('حفظ')
    expect(saved('a').in).toMatchObject({ tasks: {}, projects: { spot: 'p' } })
    expect(screen.getByText('الموقع')).toBeTruthy()
    fireEvent.click(screen.getByText('العقد'))
    clickButton('خيارات أكثر')
    await choose('')
    clickButton('حفظ')
    expect(saved('a').in).toEqual({ tasks: {} })
  })

  it('مهمة جديدة في المصفوفة مع مشروعها', async () => {
    withProjects()
    await renderApp({ tools: ['matrix', 'projects'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'أضف إلى مهم وعاجل' }))
    fireEvent.change(screen.getByLabelText('المهمة'), { target: { value: 'اختر الألوان' } })
    await choose('q')
    clickButton('حفظ')
    expect(readSaved('tool:tasks').items[0].in).toMatchObject({ matrix: { spot: 'do' }, projects: { spot: 'q' } })
  })

  it('داخل المشاريع: تنقل الخطوة إلى مشروع آخر، ولا تُحفظ بلا مكان', async () => {
    withProjects('p')
    save('tool:tasks', { items: [task('a', 'العقد', { projects: { spot: 'p', at: 1 } })] })
    await renderApp({ tools: ['projects'], route: '/tool/projects' })
    fireEvent.click(await screen.findByText('العقد'))
    await choose('')
    expect(screen.getByRole('button', { name: 'حفظ' }).disabled).toBe(true)
    await choose('q')
    clickButton('حفظ')
    expect(saved('a').in.projects.spot).toBe('q')
    expect(screen.queryByText('العقد')).toBeNull()
  })

  it('زر «أرسلها إلى» يسأل عن المشروع', async () => {
    withProjects()
    save('tool:tasks', { items: [task('a', 'العقد', { tasks: {} }, { day: toDay() })] })
    await renderApp({ tools: ['tasks', 'projects'], route: '/tool/tasks' })
    fireEvent.click(await screen.findByRole('button', { name: 'أرسل العقد إلى أداة أخرى' }))
    await choose('q', 'أي مشروع؟')
    clickButton('أرسلها')
    expect(saved('a').in).toMatchObject({ tasks: {}, projects: { spot: 'q' } })
  })

  it('المصروف والوقت يُحفظ معهما المشروع', async () => {
    withProjects()
    save('tool:expenses', { items: [expense('e', 50)] })
    const { unmount } = await renderApp({ tools: ['expenses', 'projects'], route: '/tool/expenses' })
    fireEvent.click(await screen.findByText('أخرى'))
    await choose('p')
    clickButton('حفظ')
    expect(readSaved('tool:expenses').items[0]).toMatchObject({ amount: 50, project: 'p' })
    unmount()
    save('tool:timelog', { items: [{ id: 't', name: 'تصميم', day: toDay(), at: 1, minutes: 30, project: 'q' }] })
    await renderApp({ tools: ['timelog', 'projects'], route: '/tool/timelog' })
    fireEvent.click((await screen.findAllByRole('button', { name: /تصميم/ }))[0])
    expect(readSaved('tool:timelog').run).toMatchObject({ name: 'تصميم', project: 'q' })
    await choose('p')
    expect(readSaved('tool:timelog').run.project).toBe('p')
  })

  it.each(['focus', 'pomodoro'])('%s: المشروع المختار يبقى محفوظاً', async (id) => {
    withProjects()
    await renderApp({ tools: [id, 'projects'], route: `/tool/${id}` })
    await choose('p')
    expect(readSaved(`tool:${id}`).project).toBe('p')
  })

  it('المطلوب بعد اجتماع المشروع يصير من خطواته', async () => {
    withProjects()
    save('tool:meetings', { items: [{ id: 'm', title: 'البداية', day: toDay(), who: '', agenda: '', notes: '', decisions: [], actions: [{ id: 'x', text: 'أرسل العرض', taskId: null }], createdAt: 1 }], openId: 'm' })
    await renderApp({ tools: ['meetings', 'projects'], route: '/tool/meetings' })
    await choose('p')
    clickButton('مهامي')
    await waitFor(() => expect(readSaved('tool:tasks')?.items[0]).toMatchObject({ text: 'أرسل العرض', in: { tasks: {}, projects: { spot: 'p' } } }))
  })
})

describe('صفحة المشروع', () => {
  it('تجمع الوقت والمال والملاحظات من كل الأوضاع، والضغط يفتحها في وضعها', async () => {
    withProjects('p')
    save('profiles', { notes: { main: 'الشركة', active: null, list: [{ id: 'k1', name: 'المتجر' }] } })
    save('tool:notes', { notes: [note('n1', 'ألوان الهوية', { project: 'p' }), note('n3', 'ليست له')] })
    save('tool:notes@k1', { notes: [note('n2', 'عنوان المورد\nتفاصيل', { project: 'p' })] })
    save('tool:expenses', { items: [expense('e1', 100, { project: 'p', note: 'نطاق' }), expense('e2', 900, { project: 'q' })] })
    save('tool:focus', { sessions: [{ id: 's', at: 1, minutes: 50, project: 'p' }] })
    save('tool:timelog', { items: [{ id: 't', name: 'تصميم', day: toDay(), at: 1, minutes: 45, project: 'p' }] })
    await renderApp({ tools: ['projects', 'notes', 'expenses', 'focus', 'timelog'], route: '/tool/projects' })
    expect(await screen.findByText('1:35')).toBeTruthy()
    expect(screen.getByText('نطاق')).toBeTruthy()
    expect(screen.getByText('ألوان الهوية')).toBeTruthy()
    expect(screen.queryByText('ليست له')).toBeNull()
    fireEvent.click(screen.getByText('عنوان المورد'))
    await waitFor(() => expect(currentPath()).toBe('/tool/notes'))
    expect((await screen.findByLabelText('نص الملاحظة')).value).toContain('عنوان المورد')
    expect(readSaved('profiles').notes.active).toBe('k1')
    clickButton('تم')
    expect(screen.queryByLabelText('نص الملاحظة')).toBeNull()
  })

  it.each([['expenses', { items: [expense('e1', 100, { project: 'p', note: 'نطاق' })] }, 'نطاق', 'تعديل المصروف']])('%s يُفتح من المشروع', async (id, data, text, title) => {
    withProjects('p')
    save(`tool:${id}`, data)
    await renderApp({ tools: ['projects', id], route: '/tool/projects' })
    fireEvent.click(await screen.findByText(text))
    expect(await screen.findByRole('dialog', { name: title })).toBeTruthy()
  })

  it('الاجتماع يُفتح من المشروع', async () => {
    withProjects('p')
    save('tool:meetings', { items: [{ id: 'm', title: 'البداية', day: toDay(), who: '', agenda: '', notes: '', decisions: [], actions: [], createdAt: 1, project: 'p' }] })
    await renderApp({ tools: ['projects', 'meetings'], route: '/tool/projects' })
    fireEvent.click(await screen.findByText('البداية'))
    expect((await screen.findByLabelText('عنوان الاجتماع')).value).toBe('البداية')
  })

  it('حذف المشروع لا يحذف ملاحظاته ومصروفاته', async () => {
    withProjects('p')
    save('tool:notes', { notes: [note('n1', 'ألوان الهوية', { project: 'p' })] })
    await renderApp({ tools: ['projects', 'notes'], route: '/tool/projects' })
    await screen.findByText('ألوان الهوية')
    clickButton('حذف')
    expect(readSaved('tool:projects').items.map((item) => item.id)).toEqual(['q', 'z'])
    expect(readSaved('tool:notes').notes).toHaveLength(1)
  })

  it('التقرير يعرض وقت كل مشروع', async () => {
    withProjects()
    save('tool:pomodoro', { sessions: [{ id: 's', at: 1, minutes: 90, project: 'q' }] })
    await renderApp({ tools: ['projects', 'pomodoro'], route: '/tool/projects/stats' })
    expect(await screen.findByText('وقت العمل بالساعات')).toBeTruthy()
    expect(screen.getByText('1.5')).toBeTruthy()
  })
})

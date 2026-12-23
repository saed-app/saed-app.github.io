import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { collectDue } from '../src/components/Reminders.jsx'
import { ambient } from '../src/core/ambient.js'
import { toDay } from '../src/core/dates.js'
import { profileStore } from '../src/core/profiles.js'
import { toolStore } from '../src/core/toolData.js'
import { getTool, tools } from '../src/tools/registry.js'
import { clickButton, currentPath, readSaved, renderApp, save } from './helpers.jsx'

// بعض الخانات معها سطر شرح داخل عنوانها
const type = (label, value) => fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })
const two = (tool, active = null) => save('profiles', { [tool]: { main: 'كتابة', active, list: [{ id: 'k1', name: 'رسائل' }] } })
const task = (id, text, places, more) => ({ id, text, note: '', day: null, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, in: places, ...more })
const saved = (id) => readSaved('tool:tasks').items.find((item) => item.id === id)

describe('أوضاع الأداة', () => {
  it('إضافة وضع من «ضبط»: له مدته، والأساسي لا يتغير', async () => {
    save('tool:pomodoro', { work: 50 })
    const { unmount } = await renderApp({ tools: ['pomodoro'], route: '/tool/pomodoro/settings' })
    fireEvent.click(await screen.findByRole('button', { name: 'أضف وضعاً' }))
    await screen.findByRole('dialog', { name: 'وضع جديد' })
    type('اسم الوضع الجديد', 'رسائل')
    type('اسم وضعك الحالي', 'كتابة')
    clickButton('حفظ')
    expect((await screen.findByRole('button', { name: 'رسائل' })).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'زيادة وقت العمل' }))
    const [{ id }] = readSaved('profiles').pomodoro.list
    expect(readSaved(`tool:pomodoro@${id}`).work).toBe(30)
    expect(readSaved('tool:pomodoro').work).toBe(50)
    unmount()
    await renderApp({ tools: ['pomodoro'], route: '/tool/pomodoro' })
    expect((await screen.findByRole('timer')).textContent).toBe('30:00')
    clickButton('كتابة')
    expect(screen.getByRole('timer').textContent).toBe('50:00')
  })

  it('من عنده وضع واحد لا يرى أسماء الأوضاع', async () => {
    await renderApp({ tools: ['pomodoro'], route: '/tool/pomodoro' })
    await screen.findByRole('timer')
    expect(screen.queryByRole('group', { name: 'الأوضاع' })).toBeNull()
  })

  it.each(tools.map((tool) => [tool.id]))('%s: صفحاتها الثلاث تعمل في وضع ثانٍ، ولا تكتب في الأساسي', async (id) => {
    two(id, 'k1')
    for (const page of ['', '/settings', '/stats']) {
      const { unmount } = await renderApp({ tools: [id], route: `/tool/${id}${page}` })
      expect((await screen.findByRole('button', { name: 'رسائل' })).getAttribute('aria-pressed')).toBe('true')
      await act(async () => {})
      unmount()
    }
    expect(readSaved(`tool:${id}`)).toBeNull()
  })

  it('المصروفات والملاحظات: ما في وضع لا يظهر في الآخر، والمسودة كذلك', async () => {
    two('notes')
    save('tool:notes', { notes: [{ id: 'a', text: 'فكرة المقال', category: null, pinned: false, createdAt: 1, updatedAt: 1 }] })
    await renderApp({ tools: ['notes'], route: '/tool/notes' })
    expect(await screen.findByText('فكرة المقال')).toBeTruthy()
    clickButton('رسائل')
    await waitFor(() => expect(screen.queryByText('فكرة المقال')).toBeNull())
    clickButton('كتابة')
    expect(await screen.findByText('فكرة المقال')).toBeTruthy()
  })

  it('الأسماء تتغير من «ضبط»، والاسم الفارغ له بديل', async () => {
    two('matrix')
    await renderApp({ tools: ['matrix'], route: '/tool/matrix/settings' })
    fireEvent.change(await screen.findByLabelText('اسم وضع رسائل'), { target: { value: 'البيت' } })
    expect(screen.getByRole('button', { name: 'البيت' })).toBeTruthy()
    type('اسم وضع البيت', '')
    expect(screen.getByRole('button', { name: 'وضع 2' })).toBeTruthy()
  })
})

describe('المهام بين الأوضاع', () => {
  it('مهمة الوضع تظهر فيه وحده، وتُشارك مع الوضع الآخر', async () => {
    two('matrix', 'k1')
    save('tool:tasks', { items: [task('a', 'العقد', { matrix: { spot: 'do', at: 1 } })] })
    await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'أضف إلى مهم وعاجل' }))
    expect(screen.queryByText('العقد')).toBeNull()
    type('المهمة', 'رد على العميل')
    clickButton('حفظ')
    const made = readSaved('tool:tasks').items.find((item) => item.text === 'رد على العميل')
    expect(Object.keys(made.in)).toEqual(['matrix@k1'])
    fireEvent.click(await screen.findByText('رد على العميل'))
    fireEvent.click(screen.getByRole('button', { name: 'مصفوفة أيزنهاور: كتابة', pressed: false }))
    clickButton('حفظ')
    expect(Object.keys(saved(made.id).in)).toEqual(['matrix@k1', 'matrix'])
  })

  it('القالب يُعبأ من الوضع الآخر', async () => {
    two('matrix', 'k1')
    save('tool:tasks', { items: [task('a', 'العقد', { matrix: { spot: 'plan', at: 1 } })] })
    await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'خذ من مهامك الأخرى' }))
    expect(screen.getByLabelText('مكان العقد').value).toBe('plan')
    clickButton('حفظ')
    expect(saved('a').in).toMatchObject({ matrix: { spot: 'plan' }, 'matrix@k1': { spot: 'plan' } })
  })

  it('«المهام»: لكل وضع مهامه وضبطه، والتذكير والتكرار يبقيان فيه', async () => {
    two('tasks', 'k1')
    const day = toDay()
    save('tool:tasks', { items: [task('a', 'مهمة الأساسي', undefined, { day }), task('b', 'تقرير يومي', { 'tasks@k1': {} }, { day, time: '23:59', repeat: 'daily', repeatFrom: day })], remindTime: '07:00' })
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    expect(await screen.findByText('تقرير يومي')).toBeTruthy()
    expect(screen.queryByText('مهمة الأساسي')).toBeNull()
    fireEvent.click(screen.getByText('تقرير يومي'))
    clickButton('حفظ')
    expect(saved('b')).toMatchObject({ time: '23:59', repeat: 'daily' })
    fireEvent.click(screen.getByRole('checkbox', { name: 'إنجاز تقرير يومي' }))
    expect(saved('b')).toMatchObject({ doneAt: null, in: { 'tasks@k1': {} } })
    expect(saved('b').day > day).toBe(true)
    clickButton('كتابة')
    expect(await screen.findByText('مهمة الأساسي')).toBeTruthy()
    expect(readSaved('tool:tasks').remindTime).toBe('07:00')
  })

  it('حذف الوضع يحذف ما فيه بعد التأكيد، وتبقى المهمة المشتركة', async () => {
    two('matrix', 'k1')
    save('tool:matrix@k1', { showDone: false })
    save('draft:fill:matrix@k1', { draft: null })
    save('tool:tasks', { items: [task('a', 'له وحده', { 'matrix@k1': { spot: 'do', at: 1 } }), task('b', 'مشتركة', { matrix: { spot: 'do', at: 1 }, 'matrix@k1': { spot: 'do', at: 1 } })] })
    await renderApp({ tools: ['matrix'], route: '/tool/matrix/settings' })
    fireEvent.click(await screen.findByRole('button', { name: 'حذف وضع رسائل' }))
    expect(readSaved('tool:tasks').items).toHaveLength(2)
    clickButton('احذفه')
    await waitFor(() => expect(readSaved('tool:tasks').items.map((item) => [item.id, Object.keys(item.in)])).toEqual([['b', ['matrix']]]))
    await waitFor(() => expect(Object.keys(localStorage).filter((key) => key.endsWith('@k1'))).toEqual([]))
    expect(screen.queryByRole('group', { name: 'الأوضاع' })).toBeNull()
  })
})

describe('الوقت والتذكيرات والرئيسية', () => {
  it('البدء في وضع يوقف مؤقت الوضع الآخر', async () => {
    two('pomodoro', 'k1')
    save('tool:pomodoro', { timer: { mode: 'work', endsAt: Date.now() + 600000, left: null, length: 1500000, round: 1 } })
    await renderApp({ tools: ['pomodoro'], route: '/tool/pomodoro' })
    fireEvent.click(await screen.findByRole('button', { name: 'ابدأ' }))
    expect(readSaved('tool:pomodoro').timer).toMatchObject({ endsAt: null })
    expect(readSaved('tool:pomodoro').timer.left).toBeGreaterThan(500000)
    expect(readSaved('tool:pomodoro@k1').timer.endsAt).toBeGreaterThan(Date.now())
    expect(screen.getByText('توقف المؤقت في «كتابة».')).toBeTruthy()
  })

  it('صوت التركيز لا يوقفه الوضع الذي لا يعمل', async () => {
    const play = vi.spyOn(ambient, 'play').mockImplementation(() => {})
    const stop = vi.spyOn(ambient, 'stop').mockImplementation(() => {})
    two('focus', 'k1')
    save('tool:focus', { sound: 'rain', run: { startedAt: Date.now(), before: 0, length: null } })
    await renderApp({ tools: ['focus'], route: '/tool/focus' })
    await screen.findByRole('timer')
    expect(play).toHaveBeenLastCalledWith('rain', 60)
    expect(stop).not.toHaveBeenCalled()
  })

  it('تذكيرات الوضع غير المفتوح تصل ومعها اسمه، ولا تتكرر تذكيرات المهام', async () => {
    const now = Date.now()
    const at = new Date(now - 60000)
    const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
    save('profiles', Object.fromEntries(['reminders', 'tasks'].map((id) => [id, { main: 'كتابة', active: null, list: [{ id: 'k1', name: 'رسائل' }] }])))
    save('tool:reminders@k1', { items: [{ id: 'r', text: 'اتصل', day: toDay(at), time, repeat: null, setAt: 0, doneAt: null }] })
    save('tool:tasks', { items: [task('a', 'العقد', { 'tasks@k1': {} }, { day: toDay(at), time, setAt: 0 })] })
    const list = [getTool('reminders'), getTool('tasks')]
    profileStore()
    toolStore('alerts', { seen: {}, snoozed: {} })
    await act(async () => {})
    collectDue(list, now)
    await act(async () => {})
    const due = collectDue(list, now)
    expect(due.map((alert) => [alert.title, alert.profile, alert.text])).toEqual([['اتصل', 'k1', 'رسائل: حان وقته.'], ['العقد', 'k1', 'رسائل: حان وقتها.']])
    expect(due[0].id.startsWith('k1:')).toBe(true)
  })

  it('الرئيسية تعرض ما يخص اليوم من كل وضع، والضغط يفتح وضعه', async () => {
    two('matrix')
    save('tool:tasks', { items: [task('a', 'العقد', { matrix: { spot: 'do', at: 1 } }), task('b', 'الرد', { 'matrix@k1': { spot: 'do', at: 1 } })] })
    await renderApp({ tools: ['matrix'] })
    expect(await within(await screen.findByRole('region', { name: 'مصفوفة أيزنهاور: كتابة' })).findByText('العقد')).toBeTruthy()
    expect(await within(screen.getByRole('region', { name: 'مصفوفة أيزنهاور: رسائل' })).findByText('الرد')).toBeTruthy()
    clickButton('مصفوفة أيزنهاور: رسائل')
    expect(currentPath()).toBe('/tool/matrix')
    expect((await screen.findByRole('button', { name: 'رسائل' })).getAttribute('aria-pressed')).toBe('true')
  })
})

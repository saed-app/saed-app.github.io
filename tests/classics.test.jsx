import { act, fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { addDays, atTime, toDay } from '../src/core/dates.js'
import { distribute, leaveRemovedTools, moveOldPlaces, putIn, takeOut } from '../src/core/taskPlaces.js'
import { calculate } from '../src/tools/calculator/views.jsx'
import { phoneLink, quietOnes } from '../src/tools/contacts/views.jsx'
import * as countdown from '../src/tools/countdown/views.jsx'
import { readUrl } from '../src/tools/links/views.jsx'
import * as reminders from '../src/tools/reminders/views.jsx'
import { byName, length, stopRun } from '../src/tools/timelog/views.jsx'
import { minutesOf } from '../src/tools/timetable/views.jsx'
import { completeTask, undoComplete } from '../src/tools/tasks/logic.js'
import { clickButton, readSaved, renderApp, save } from './helpers.jsx'

const TODAY = '2026-12-22'
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('أماكن المهام', () => {
  it('الخروج من آخر أداة يحذف المهمة، والخروج من المهام يوقف تذكيرها', () => {
    const items = [{ id: 'a', time: '09:00', repeat: 'daily' }]
    const shared = putIn(items, 'a', 'matrix', { spot: 'do' })
    expect(shared[0].time).toBe('09:00')
    expect(takeOut(shared, 'a', 'tasks')[0]).toMatchObject({ time: null, repeat: null, in: { matrix: { spot: 'do' } } })
    expect(takeOut(items, 'a', 'tasks')).toEqual([])
  })

  it('المتكررة تبقى نسختها المنجزة في التقنية، والتراجع يعيدها', () => {
    const items = [{ id: 'a', text: 'أ', day: TODAY, repeat: 'daily', repeatFrom: TODAY, doneAt: null, in: { tasks: {}, matrix: { spot: 'do' } } }]
    const next = completeTask(items, 'a', TODAY)
    expect(next[0]).toMatchObject({ day: '2026-12-23', in: { tasks: {} } })
    expect(next[1].in.matrix.spot).toBe('do')
    expect(undoComplete(next, 'a')[0]).toMatchObject({ day: TODAY, in: { matrix: { spot: 'do' } } })
  })

  it('التوزيع التلقائي يحترم العدد، ولا يأخذ ما موعده بعد اليوم', () => {
    const spots = [{ value: 'big', rank: 0 }, { value: 'mid', rank: 0.3 }]
    const tasks = [{ id: 'a', rank: 0 }, { id: 'b', rank: 0 }, { id: 'c', rank: 0.35, day: '2026-12-30' }, { id: 'd', rank: 0.45 }]
    expect(distribute(tasks, spots, { room: { big: 1, mid: 1 }, until: TODAY })).toEqual({ a: 'big', b: 'mid' })
  })

  it('أماكن الإصدار 0.5.0 تنتقل إلى المهام مرة واحدة', async () => {
    save('tool:tasks', { items: [{ id: 'a', text: 'أ' }], remindTime: '08:00' })
    save('tool:matrix', { place: { a: { spot: 'do', at: 1 } }, showDone: false })
    await moveOldPlaces()
    expect(readSaved('tool:tasks')).toMatchObject({ remindTime: '08:00', items: [{ id: 'a', in: { tasks: {}, matrix: { spot: 'do', at: 1 } } }] })
    expect(readSaved('tool:matrix')).toEqual({ showDone: false })
  })

  it('مهام الأدوات المحذوفة تنتقل إلى المهام، والمشتركة تبقى في أداتها الأخرى', async () => {
    const at = { spot: 'a', at: 1 }
    save('enabledTools', ['notes', 'abcde', 'matrix'])
    save('tool:tasks', {
      items: [
        { id: 'a', text: 'أ', doneAt: null, in: { abcde: at, moscow: at } },
        { id: 'b', text: 'ب', doneAt: null, in: { ivylee: at, matrix: { spot: 'do', at: 1 } } },
        { id: 'c', text: 'ج', doneAt: 5, in: { batch: at } },
        { id: 'd', text: 'د', doneAt: null, time: '09:00' },
      ],
      remindTime: '08:00',
    })
    await leaveRemovedTools()
    const { items, remindTime } = readSaved('tool:tasks')
    expect(remindTime).toBe('08:00')
    expect(items.map((item) => item.in)).toEqual([{ tasks: {} }, { matrix: { spot: 'do', at: 1 } }, { tasks: {} }, undefined])
    expect(items[2].doneAt).toBe(5)
    expect(items[3].time).toBe('09:00')
    // «المهام» تأخذ مكان الأداة المحذوفة، والفتح مرة أخرى لا يغيّر شيئاً
    expect(readSaved('enabledTools')).toEqual(['notes', 'tasks', 'abcde', 'matrix'])
    save('enabledTools', ['notes', 'matrix'])
    await leaveRemovedTools()
    expect(readSaved('enabledTools')).toEqual(['notes', 'matrix'])
  })

  it('من لم تنتقل له مهمة مفتوحة لا تُضاف له «المهام»', async () => {
    save('enabledTools', ['moscow'])
    save('tool:tasks', { items: [{ id: 'a', text: 'أ', doneAt: 5, in: { moscow: { at: 1 } } }] })
    await leaveRemovedTools()
    expect(readSaved('enabledTools')).toEqual(['moscow'])
    expect(readSaved('tool:tasks').items[0].in).toEqual({ tasks: {} })
  })
})

describe('منطق الأدوات الكلاسيكية', () => {
  it('الحاسبة: الأولوية والأقواس والنسبة، وما لم يكتمل لا نتيجة له', () => {
    expect(calculate('2+3×4')).toBe(14)
    expect(calculate('(2+3)×4')).toBe(20)
    expect(calculate('200+10%')).toBe(220)
    expect(calculate('200×10%')).toBe(20)
    expect(calculate('10−4−3')).toBe(3)
    expect(calculate('0.1+0.2')).toBe(0.3)
    expect(calculate('٥*٢')).toBe(10)
    expect(calculate('−5+2')).toBe(-3)
    for (const text of ['', '5+', '(5', '5÷0', '5 5)', '1.2.3']) expect(calculate(text), text).toBeNull()
  })

  it('التذكيرات: المتكرر يذكّر في كل مرة، والقادم صحيح', () => {
    const weekly = { id: 'a', text: 'أ', day: '2026-12-01', time: '09:00', repeat: 'weekly', setAt: 0, doneAt: null }
    const noon = atTime(TODAY, '12:00')
    expect(reminders.lastTime(weekly, noon)).toBe(atTime(TODAY, '09:00'))
    expect(reminders.nextDay(weekly, noon)).toBe('2026-12-29')
    expect(reminders.lastTime(weekly, atTime('2026-12-07', '12:00'))).toBe(atTime('2026-12-01', '09:00'))
    expect(reminders.lastTime({ ...weekly, repeat: 'monthly', day: '2026-10-31' }, atTime('2026-12-01', '12:00'))).toBe(atTime('2026-11-30', '09:00'))
    expect(reminders.lastTime({ ...weekly, repeat: 'daily' }, atTime(TODAY, '08:00'))).toBe(atTime('2026-12-21', '09:00'))
    expect(reminders.lastTime({ ...weekly, repeat: 'yearly', day: '2024-02-29' }, noon)).toBe(atTime('2026-02-28', '09:00'))
    expect(reminders.lastTime({ ...weekly, day: '2026-12-25' }, noon)).toBeNull()
    expect(reminders.alerts({ items: [weekly] }, noon)).toHaveLength(1)
    expect(reminders.alerts({ items: [{ ...weekly, setAt: noon }] }, noon)).toHaveLength(0)
  })

  it('سجل الوقت: التقريب إلى أعلى، وأقل من نصف دقيقة لا يُسجل', () => {
    const run = { name: 'عميل', startedAt: atTime(TODAY, '09:00') }
    const at = (minutes) => run.startedAt + minutes * 60000
    expect(stopRun({ run, items: [], round: 15 }, at(16)).items[0]).toMatchObject({ day: TODAY, minutes: 30 })
    expect(stopRun({ run, items: [], round: 1 }, at(16)).items[0].minutes).toBe(16)
    expect(stopRun({ run, items: [], round: 1 }, at(0.2))).toEqual({ run: null })
    expect(length(65)).toBe('1:05')
    expect(byName([{ name: 'أ', minutes: 5 }, { name: 'ب', minutes: 9 }, { name: 'أ', minutes: 6 }]).map((row) => row.value)).toEqual([11, 9])
  })

  it('العد التنازلي يذكّر قبل الموعد', () => {
    const items = [{ id: 'a', title: 'أ', day: '2026-12-29', before: 7, setAt: 0 }]
    expect(countdown.alerts({ items }, atTime(TODAY, '09:00'))).toHaveLength(1)
    expect(countdown.alerts({ items }, atTime('2026-12-30', '09:00'))).toHaveLength(0)
  })

  it('الروابط والأرقام: لا يُقبل إلا رابط موقع', () => {
    expect(readUrl('example.com/a')).toBe('https://example.com/a')
    expect(readUrl('http://example.com')).toBe('http://example.com/')
    for (const text of ['', 'كلام', 'javascript:alert(1)', 'data:text/html,hi', 'a b.com']) expect(readUrl(text), text).toBeNull()
    expect(phoneLink('+٩٦٦ 50-123')).toBe('tel:+96650123')
    expect(quietOnes([{ last: '2026-11-01' }, { last: TODAY }, { last: null }], TODAY, 30)).toHaveLength(1)
  })

  it('جدول الأسبوع', () => {
    expect(minutesOf([{ days: [0, 2], from: '09:00', to: '10:30' }], 2)).toBe(90)
  })
})

describe('صفحات الأدوات الكلاسيكية', () => {
  it('القوائم: إضافة وتعليم وحذف ما انتهى والتراجع', async () => {
    await renderApp({ tools: ['lists'], route: '/tool/lists' })
    fireEvent.click(await screen.findByRole('button', { name: 'قائمة جديدة' }))
    await act(async () => {})
    type('أضف إلى القائمة', 'العرض')
    fireEvent.click(within(screen.getByLabelText('أضف إلى القائمة').closest('form')).getByRole('button'))
    fireEvent.click(await screen.findByRole('checkbox', { name: 'العرض' }))
    clickButton('احذف ما انتهى')
    expect(readSaved('tool:lists').items[0].rows).toHaveLength(0)
    clickButton('تراجع')
    expect(readSaved('tool:lists').items[0].rows).toHaveLength(1)
  })

  it('التذكيرات: لا يُحفظ وقت مضى', async () => {
    await renderApp({ tools: ['reminders'], route: '/tool/reminders' })
    fireEvent.click(await screen.findByRole('button', { name: 'تذكير جديد' }))
    type('ذكّرني بـ', 'تجديد العقد')
    type('تاريخ آخر', addDays(toDay(), -1))
    expect(screen.getByRole('button', { name: 'حفظ' }).disabled).toBe(true)
    type('بعد كم يوم', '37')
    clickButton('حفظ')
    expect(readSaved('tool:reminders').items[0].day).toBe(addDays(toDay(), 37))
    expect(await screen.findByText('تجديد العقد')).toBeTruthy()
  })

  it('الحاسبة: الأزرار والضريبة والسجل', async () => {
    await renderApp({ tools: ['calculator'], route: '/tool/calculator' })
    await screen.findByLabelText('العملية')
    for (const key of ['1', '0', '0']) clickButton(key)
    clickButton('أضف الضريبة 15%')
    expect(readSaved('tool:calculator')).toMatchObject({ text: '115', history: [{ value: 115 }] })
  })
})

import { act } from 'react'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { collectComing } from '../src/components/PhoneAlerts.jsx'
import { addDays, atTime, toDay } from '../src/core/dates.js'
import { numberOf, phone } from '../src/core/phone.js'
import { profileStore } from '../src/core/profiles.js'
import { toolStore } from '../src/core/toolData.js'
import SoundPage from '../src/settings/SoundPage.jsx'
import { getTool, tools } from '../src/tools/registry.js'
import { currentPath, readSaved, renderApp, save } from './helpers.jsx'

const TODAY = '2026-12-22' // الثلاثاء
const NOW = atTime(TODAY, '08:00')

async function coming(ids, now = NOW) {
  const list = ids.map(getTool)
  profileStore()
  toolStore('alerts', { seen: {}, snoozed: {} })
  collectComing(list, now)
  await act(async () => {})
  collectComing(list, now)
  await act(async () => {})
  return collectComing(list, now)
}
const when = (alerts) => alerts.map(({ at, title }) => [toDay(new Date(at)), new Date(at).getHours(), title])

describe('التذكيرات القادمة التي يجدولها الجوال', () => {
  it('كل أداة لها تذكيرات تعطي أوقاتها', () => {
    const alerting = tools.filter((tool) => tool.alerts)
    expect(alerting).toHaveLength(13)
    for (const tool of alerting) expect(tool.alertTimes, tool.id).toBeTypeOf('function')
  })

  it('المهمة والموعد والمستحق بأوقاتها، دون المنجز وما مضى', async () => {
    const task = (id, day, more) => ({ id, text: id, day, time: '10:00', setAt: 0, doneAt: null, in: { tasks: {} }, ...more })
    save('tool:tasks', { items: [task('العقد', TODAY), task('منجزة', TODAY, { doneAt: 1 }), task('قديمة', '2026-12-01'), task('بلا وقت', TODAY, { time: null })] })
    save('tool:appointments', { items: [{ id: 'm', title: 'اجتماع', day: '2026-12-23', time: '16:00', before: 60, place: 'المكتب', setAt: 0 }] })
    save('tool:dues', { items: [{ id: 'd', kind: 'in', who: 'أحمد', amount: 500, day: '2026-12-24', payments: [], setAt: 0 }] })
    const alerts = await coming(['tasks', 'appointments', 'dues'])
    expect(when(alerts)).toEqual([[TODAY, 10, 'العقد'], ['2026-12-23', 15, 'اجتماع'], ['2026-12-24', 9, 'موعد الدفع: أحمد']])
    // النص مكتوب كما سيُقرأ يوم وصوله
    expect(alerts[1].text).toContain('اليوم')
    expect(alerts[1].text).toContain('المكتب')
    expect(alerts[0].extra).toEqual({ id: alerts[0].id, tool: 'tasks', profile: null })
  })

  it('بقية الأدوات ذات المواعيد', async () => {
    save('tool:contacts', { items: [{ id: 'c', name: 'سعد', company: '', next: '2026-12-23', nextSetAt: 0 }] })
    save('tool:countdown', { items: [{ id: 'k', title: 'الإطلاق', day: '2026-12-31', before: 7, setAt: 0 }] })
    save('tool:renewals', { items: [{ id: 'r', title: 'السجل', day: '2027-01-10', before: 10, setAt: 0, history: [] }] })
    save('tool:waiting', { items: [{ id: 'w', what: 'الرد', who: 'خالد', day: '2026-12-25', setAt: 0, doneDay: null }], time: '11:00' })
    save('tool:timeblock', { items: [{ id: 'b', title: 'كتابة', day: TODAY, from: '13:00', to: '14:00', setAt: 0 }] })
    expect(when(await coming(['contacts', 'countdown', 'renewals', 'waiting', 'timeblock']))).toEqual([
      [TODAY, 13, 'كتابة'],
      ['2026-12-23', 9, 'تابع سعد'],
      ['2026-12-24', 9, 'الإطلاق'],
      ['2026-12-25', 11, 'تابع خالد'],
      ['2026-12-31', 9, 'السجل'],
      ['2027-01-10', 9, 'السجل'],
    ])
  })

  it('المتكرر يُجدول لأيامه القادمة، والسنوي لموعده القادم', async () => {
    const item = (id, day, repeat) => ({ id, text: id, day, time: '09:00', repeat, setAt: 0, doneAt: null })
    save('tool:reminders', { items: [item('أسبوعي', '2026-12-15', 'weekly'), { ...item('سنوي', '2026-06-01', 'yearly'), time: '11:00' }] })
    expect(when(await coming(['reminders']))).toEqual([
      ...[0, 7, 14, 21, 28].map((count) => [addDays(TODAY, count), 9, 'أسبوعي']),
      ['2027-06-01', 11, 'سنوي'],
    ])
  })

  it('العادة في أيامها فقط، وما أُنجز اليوم لا يذكّر به', async () => {
    save('tool:habits', { habits: [{ id: 'h', name: 'المشي', days: [2, 4], time: '17:00', since: TODAY, setAt: 0 }], log: { h: { [TODAY]: true } } })
    const alerts = await coming(['habits'])
    expect(when(alerts).slice(0, 2)).toEqual([['2026-12-24', 17, 'المشي'], ['2026-12-29', 17, 'المشي']])
    expect(alerts[0].text).toContain('حان وقتها')
  })

  it('مراجعة الأسبوع لأسابيع قادمة', async () => {
    save('tool:weekly', { remind: true, day: 4, time: '14:00', setAt: 0, weeks: {} })
    expect((await coming(['weekly'])).map(({ at }) => toDay(new Date(at)))).toEqual(['2026-12-24', '2026-12-31', '2027-01-07', '2027-01-14', '2027-01-21'])
  })

  it('نهاية التركيز وبومودورو، دون أن يتغير المحفوظ', async () => {
    save('tool:focus', { run: { startedAt: NOW, before: 0, length: 45 * 60000 } })
    save('tool:pomodoro', { timer: { mode: 'work', endsAt: NOW + 25 * 60000, left: null, length: 25 * 60000, round: 1 } })
    const alerts = await coming(['focus', 'pomodoro'])
    expect(alerts.map(({ at, title }) => [(at - NOW) / 60000, title])).toEqual([[25, 'انتهت الجلسة'], [45, 'انتهى وقت التركيز']])
    expect(toolStore('tool:focus').value.run.startedAt).toBe(NOW)
    expect(readSaved('tool:focus').sessions).toBeUndefined()
  })

  it('المؤجل يصل في وقته الجديد، وما أُغلق لا يعود', async () => {
    const item = (id, time) => ({ id, text: id, day: TODAY, time, repeat: null, setAt: 0, doneAt: null })
    save('tool:reminders', { items: [item('مؤجل', '07:55'), item('مغلق', '10:00')] })
    save('alerts', { seen: { [`reminder:مغلق:${atTime(TODAY, '10:00')}`]: 1 }, snoozed: { [`reminder:مؤجل:${atTime(TODAY, '07:55')}`]: NOW + 600000 } })
    expect((await coming(['reminders'])).map(({ at, title }) => [at, title])).toEqual([[NOW + 600000, 'مؤجل']])
  })

  it('لا يزيد عن 60، والأقرب أولاً، ولكل واحد رقم مختلف', async () => {
    const habit = (id, time) => ({ id, name: id, days: [0, 1, 2, 3, 4, 5, 6], time, since: TODAY, setAt: 0 })
    save('tool:habits', { habits: ['a', 'b', 'c', 'd', 'e'].map((id, index) => habit(id, `1${index}:00`)) })
    const alerts = await coming(['habits'])
    expect(alerts).toHaveLength(60)
    expect(toDay(new Date(alerts.at(-1).at))).toBe(addDays(TODAY, 11))
    expect(new Set(alerts.map(({ id }) => numberOf(id))).size).toBe(60)
  })

  it('تذكير الوضع الآخر معه اسمه', async () => {
    save('profiles', { reminders: { main: 'كتابة', active: null, list: [{ id: 'k1', name: 'رسائل' }] } })
    save('tool:reminders@k1', { items: [{ id: 'r', text: 'اتصل', day: TODAY, time: '10:00', repeat: null, setAt: 0, doneAt: null }] })
    const [alert] = await coming(['reminders'])
    expect(alert.text).toBe('رسائل: حان وقته.')
    expect(alert.extra).toMatchObject({ tool: 'reminders', profile: 'k1' })
  })
})

describe('داخل تطبيق الجوال', () => {
  let schedule
  let open
  let permission
  beforeEach(() => {
    vi.stubGlobal('Capacitor', { isNativePlatform: () => true })
    permission = 'default'
    vi.spyOn(phone, 'permission').mockImplementation(async () => permission)
    vi.spyOn(phone, 'requestPermission').mockImplementation(async () => (permission = 'granted'))
    schedule = vi.spyOn(phone, 'schedule').mockResolvedValue()
    vi.spyOn(phone, 'clearDelivered').mockResolvedValue()
    vi.spyOn(phone, 'matchStatusBar').mockResolvedValue()
    vi.spyOn(phone, 'onOpen').mockImplementation((listener) => {
      open = listener
      return () => {}
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  const tomorrow = addDays(toDay(), 1)
  const reminder = { id: 'r', text: 'اتصل بالعميل', day: tomorrow, time: '10:00', repeat: null, setAt: 0, doneAt: null }

  it('يطلب الإذن عند أول تذكير ثم يجدوله، والضغط عليه يفتح أداته', async () => {
    save('tool:reminders', { items: [reminder] })
    await renderApp({ tools: ['reminders'] })
    await waitFor(() => expect(schedule).toHaveBeenCalled())
    expect(phone.requestPermission).toHaveBeenCalledTimes(1)
    const [list] = schedule.mock.lastCall
    expect(list.map(({ title }) => title)).toEqual(['اتصل بالعميل'])
    act(() => open(list[0].extra))
    expect(currentPath()).toBe('/tool/reminders')
    await waitFor(() => expect(readSaved('alerts').seen[list[0].id]).toBeTruthy())
  })

  it('لا يطلب الإذن قبل أن يكون هناك تذكير', async () => {
    await renderApp({ tools: ['reminders'] })
    await waitFor(() => expect(schedule).toHaveBeenCalledWith([], { sound: true }))
    expect(phone.requestPermission).not.toHaveBeenCalled()
  })

  it('إيقاف الإشعارات يلغي المجدول', async () => {
    save('settings', { notifications: false, tourSeen: true })
    save('tool:reminders', { items: [reminder] })
    await renderApp({ tools: ['reminders'] })
    await waitFor(() => expect(schedule).toHaveBeenCalledWith([], { sound: true }))
  })

  it('يشرح إذن الوقت الدقيق مرة واحدة، ولا يفتح إعدادات الجوال إلا بضغطة', async () => {
    vi.spyOn(phone, 'exactTiming').mockResolvedValue('denied')
    const ask = vi.spyOn(phone, 'requestExactTiming').mockResolvedValue()
    save('tool:reminders', { items: [reminder] })
    await renderApp({ tools: ['reminders'] })
    expect(await screen.findByRole('dialog', { name: 'تذكيرات في وقتها بالضبط' })).toBeTruthy()
    await waitFor(() => expect(schedule).toHaveBeenCalled())
    expect(ask).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'افتح الإعدادات' }))
    expect(ask).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog', { name: 'تذكيرات في وقتها بالضبط' })).toBeNull()
    await waitFor(() => expect(readSaved('settings').exactAsked).toBe(true))
    await act(async () => new Promise((done) => setTimeout(done, 500)))
    expect(screen.queryByRole('dialog', { name: 'تذكيرات في وقتها بالضبط' })).toBeNull()
  })

  it('من رفض الوقت الدقيق يجده في صفحة الصوت والإشعارات', async () => {
    permission = 'granted'
    vi.spyOn(phone, 'exactTiming').mockResolvedValue('denied')
    const ask = vi.spyOn(phone, 'requestExactTiming').mockResolvedValue()
    await renderApp({ ui: <SoundPage /> })
    fireEvent.click(await screen.findByRole('button', { name: 'اسمح بالوقت الدقيق' }))
    expect(ask).toHaveBeenCalledTimes(1)
  })

  it('من رفض الإشعارات لا يُجدول له شيء ولا يُسأل عن الوقت الدقيق', async () => {
    permission = 'denied'
    const exact = vi.spyOn(phone, 'exactTiming').mockResolvedValue('denied')
    save('tool:reminders', { items: [reminder] })
    await renderApp({ tools: ['reminders'] })
    await waitFor(() => expect(phone.permission).toHaveBeenCalled())
    await act(async () => new Promise((done) => setTimeout(done, 50)))
    expect(schedule).not.toHaveBeenCalled()
    expect(exact).not.toHaveBeenCalled()
  })

  it('صفحة الصوت والإشعارات تتكلم عن الجوال', async () => {
    permission = 'denied'
    await renderApp({ ui: <SoundPage /> })
    expect(screen.getByRole('switch', { name: 'الإشعارات' }).getAttribute('aria-checked')).toBe('true')
    expect(screen.getByText('التذكيرات تصلك وساعد مغلق.')).toBeTruthy()
    expect(await screen.findByText('جوالك لا يسمح بإشعارات ساعد. فعّلها من إعدادات الجوال.')).toBeTruthy()
    fireEvent.click(screen.getByRole('switch', { name: 'الإشعارات' }))
    expect(readSaved('settings').notifications).toBe(false)
  })
})

it('نسخة الرابط لا تجدول شيئاً ولا تطلب إذناً', async () => {
  const schedule = vi.spyOn(phone, 'schedule')
  save('tool:reminders', { items: [{ id: 'r', text: 'اتصل', day: addDays(toDay(), 1), time: '10:00', repeat: null, setAt: 0, doneAt: null }] })
  await renderApp({ tools: ['reminders'] })
  await act(async () => new Promise((done) => setTimeout(done, 400)))
  expect(schedule).not.toHaveBeenCalled()
})

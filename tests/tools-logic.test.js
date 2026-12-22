import { describe, expect, it } from 'vitest'
import { addDays, addMonths, atTime, clock, monthGrid, nextRepeat, relativeDay, startOfWeek, toDay } from '../src/core/dates.js'
import { countAfter, countOf, formatNumber, parseNumber, WORDS } from '../src/core/words.js'
import * as appointments from '../src/tools/appointments/logic.js'
import * as expenses from '../src/tools/expenses/logic.js'
import * as focus from '../src/tools/focus/logic.js'
import * as pomodoro from '../src/tools/pomodoro/logic.js'
import * as goals from '../src/tools/goals/logic.js'
import * as habits from '../src/tools/habits/logic.js'
import * as notes from '../src/tools/notes/logic.js'
import * as tasks from '../src/tools/tasks/logic.js'

const TODAY = '2026-12-22'
const T = atTime(TODAY, '09:00')

describe('التواريخ والأعداد', () => {
  it('الأشهر القصيرة لا تزيح موعد يوم 31', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(nextRepeat('2027-01-31', 'monthly', '2027-02-28')).toBe('2027-03-31')
    expect(nextRepeat('2028-02-29', 'yearly', '2028-02-29')).toBe('2029-02-28')
  })

  it('المتكرر المتأخر ينتقل إلى موعد بعد اليوم', () => {
    expect(nextRepeat('2026-12-01', 'weekly', TODAY)).toBe('2026-12-29')
    expect(nextRepeat('2026-12-01', 'daily', TODAY)).toBe('2026-12-23')
    expect(nextRepeat('2020-05-10', 'monthly', TODAY)).toBe('2027-01-10')
  })

  it('بداية الأسبوع حسب الإعداد', () => {
    expect(startOfWeek(TODAY, 'sunday')).toBe('2026-12-20')
    expect(startOfWeek(TODAY, 'saturday')).toBe('2026-12-19')
    expect(startOfWeek(TODAY, 'monday')).toBe('2026-12-21')
    expect(monthGrid(TODAY, 'sunday').slice(0, 3)).toEqual([null, null, '2026-12-01'])
  })

  it('الأيام القريبة بأسمائها', () => {
    expect(['2026-12-21', TODAY, '2026-12-23'].map((day) => relativeDay(day, TODAY))).toEqual(['أمس', 'اليوم', 'غداً'])
  })

  it('العدد مع المعدود', () => {
    const say = (number) => countOf(number, WORDS.day)
    expect(countAfter(2, WORDS.day)).toBe('يومين')
    expect([1, 2, 3, 11, 100, 103].map(say)).toEqual(['يوم واحد', 'يومان', '3 أيام', '11 يوماً', '100 يوم', '103 أيام'])
  })

  it('يقبل الأرقام العربية ويرفض غير الأرقام', () => {
    expect(parseNumber('١٢٫٥')).toBe(12.5)
    expect(parseNumber('1,250')).toBe(1250)
    expect([parseNumber(''), parseNumber('abc'), parseNumber('-5'), parseNumber('.')]).toEqual([null, null, null, null])
    expect(formatNumber(1005.75)).toBe('1,005.75')
  })
})

describe('المهام', () => {
  const make = (patch) => tasks.saveTask([], { ...tasks.emptyTask(), text: ' مهمة ', ...patch }, TODAY)

  it('التذكير دون يوم يعني اليوم', () => {
    expect(make({ time: '09:00' })[0]).toMatchObject({ text: 'مهمة', day: TODAY })
    expect(make({})[0].day).toBeNull()
  })

  it('إنجاز المتكررة ينقلها إلى موعدها التالي، والتراجع يعيدها', () => {
    const [task] = make({ day: TODAY, repeat: 'monthly' })
    const done = tasks.completeTask([task], task.id, TODAY)
    expect(done).toHaveLength(2)
    expect(done[0]).toMatchObject({ day: '2027-01-22', doneAt: null })
    expect(done[1].doneAt).toBeTruthy()
    const undone = tasks.undoComplete(done, task.id)
    expect(undone).toHaveLength(1)
    expect(undone[0].day).toBe(TODAY)
  })

  it('تتوزع على أقسامها', () => {
    const items = ['2026-12-20', TODAY, '2026-12-30', null].flatMap((day) => make({ day }))
    const groups = tasks.groupTasks(items, TODAY)
    expect([groups.late, groups.today, groups.next, groups.someday].map((list) => list.length)).toEqual([1, 1, 1, 1])
  })

  it('التذكير يظهر بعد وقته فقط، ولا يظهر لوقت مضى قبل إضافته', () => {
    const [task] = make({ day: TODAY, time: '09:00' })
    const at = atTime(TODAY, '09:00')
    const before = { items: [{ ...task, setAt: at - 1000000 }] }
    expect(tasks.alerts(before, at - 1)).toHaveLength(0)
    expect(tasks.alerts(before, at + 86400000 * 3)).toHaveLength(1)
    expect(tasks.alerts({ items: [{ ...task, setAt: at + 3600000 }] }, at + 7200000)).toHaveLength(0)
  })

  it('السحب إلى «بلا موعد» يزيل التذكير والتكرار', () => {
    const items = make({ day: TODAY, time: '09:00', repeat: 'daily' })
    expect(tasks.moveTask(items, items[0].id, null)[0]).toMatchObject({ day: null, time: null, repeat: null })
  })
})

describe('العادات', () => {
  const habit = { id: 'h', name: 'المشي', days: habits.EVERY_DAY, time: '07:00', since: '2026-12-01', setAt: 0 }
  const log = { h: Object.fromEntries([1, 2, 3].map((back) => [addDays(TODAY, -back), true])) }

  it('الأيام المتتالية لا يقطعها يوم لم ينته، ولا يوم ليس من أيامها', () => {
    expect(habits.streak(log, habit, TODAY)).toBe(3)
    expect(habits.streak(habits.setDone(log, 'h', TODAY, true), habit, TODAY)).toBe(4)
    const mondays = { ...habit, days: [1] }
    expect(habits.streak({ h: { '2026-12-14': true, '2026-12-21': true } }, mondays, TODAY)).toBe(2)
  })

  it('النسبة لا تحسب الأيام القادمة ولا ما قبل إنشائها', () => {
    const days = ['2026-11-30', '2026-12-20', '2026-12-21', TODAY, '2026-12-23']
    expect(habits.rate(log, habit, days, TODAY)).toEqual({ done: 2, due: 3, percent: 67 })
  })

  it('منبه في وقته، ثم تذكير هادئ بعد نصف ساعة، ولا شيء بعد إنجازها', () => {
    const data = { habits: [habit], log: {}, sound: 'bell', scene: 'sea' }
    const at = atTime(TODAY, '07:00')
    expect(habits.alerts(data, at)[0].kind).toBe('alarm')
    expect(habits.alerts(data, at + 3600000)[0].kind).toBe('notice')
    expect(habits.alerts({ ...data, log: { h: { [TODAY]: true } } }, at)).toHaveLength(0)
  })
})

describe('بقية الأدوات', () => {
  it('الملاحظات: بحث وتثبيت وتجاهل الفارغة', () => {
    const list = [
      { id: '1', text: 'أول', category: 'عمل', pinned: false, createdAt: 1, updatedAt: 5 },
      { id: '2', text: 'ثان', category: null, pinned: true, createdAt: 2, updatedAt: 2 },
      { id: '3', text: '  ', category: null, pinned: false, createdAt: 3, updatedAt: 9 },
    ]
    expect(notes.visibleNotes(list, {}).map((note) => note.id)).toEqual(['2', '1'])
    expect(notes.visibleNotes(list, { query: 'أول' })).toHaveLength(1)
    expect(notes.noteStats(list, ['عمل'], []).byCategory).toEqual([{ label: 'عمل', value: 1 }, { label: 'بلا تصنيف', value: 1 }])
  })

  it('المصروفات: الجمع دون كسور غريبة', () => {
    const items = expenses.saveExpense(
      expenses.saveExpense([], { ...expenses.emptyExpense(TODAY, 'طعام'), amount: '٠٫١' }),
      { ...expenses.emptyExpense(TODAY, 'طعام'), amount: '0.2' },
    )
    expect(expenses.sum(items)).toBe(0.3)
    expect(expenses.byCategory(items)).toEqual([{ label: 'طعام', value: 0.3 }])
    expect([expenses.validAmount('0'), expenses.validAmount('x'), expenses.validAmount('5')]).toEqual([false, false, true])
  })

  it('الأهداف: التقدم من الخطوات', () => {
    let items = goals.saveGoal([], { ...goals.emptyGoal(), title: 'هدف' }, TODAY)
    const { id } = items[0]
    items = goals.addStep(goals.addStep(items, id, 'أ'), id, 'ب')
    items = goals.toggleStep(items, id, items[0].steps[0].id, TODAY)
    expect(goals.progress(items[0]).percent).toBe(50)
  })

  it('بومودورو: الجلسة تُحفظ عند انتهائها، والراحة الطويلة بعد آخر جولة', () => {
    let data = { ...pomodoro.DATA.defaults }
    data = { ...data, ...pomodoro.start(data, 0) }
    expect(pomodoro.finishIfDue(data, 1000)).toBeNull()
    data = { ...data, ...pomodoro.finishIfDue(data, 25 * 60000) }
    expect(data.sessions[0].minutes).toBe(25)
    expect(data.timer).toMatchObject({ mode: 'short', endsAt: null })
    expect(pomodoro.nextMode({ timer: { mode: 'work', round: 4 }, rounds: 4 }).mode).toBe('long')
  })

  it('بومودورو: الإيقاف المؤقت يحفظ الباقي', () => {
    let data = { ...pomodoro.DATA.defaults }
    data = { ...data, ...pomodoro.start(data, 0) }
    data = { ...data, ...pomodoro.pause(data, 60000) }
    expect(clock(pomodoro.remaining(data, 999999))).toBe('24:00')
    data = { ...data, ...pomodoro.start(data, 1000000) }
    expect(pomodoro.remaining(data, 1000000)).toBe(24 * 60000)
    expect(data.timer.length).toBe(25 * 60000)
  })

  it('بومودورو: البدء التلقائي ينتقل إلى الراحة، ولا يبدأ وحده بعد غياب طويل', () => {
    let data = { ...pomodoro.DATA.defaults, auto: true }
    data = { ...data, ...pomodoro.start(data, 0) }
    const at = 25 * 60000
    expect(pomodoro.finishIfDue(data, at + 500).timer).toMatchObject({ mode: 'short', endsAt: at + 500 + 5 * 60000 })
    expect(pomodoro.finishIfDue(data, at + 3600000).timer.endsAt).toBeNull()
  })

  it('التركيز: يتوقف متى أراد المستخدم ويحفظ ما مضى، دون وقت الإيقاف المؤقت', () => {
    let data = { ...focus.DATA.defaults, length: null }
    data = { ...data, ...focus.play(data, T) }
    data = { ...data, ...focus.pause(data, T + 10 * 60000) }
    data = { ...data, ...focus.play(data, T + 60 * 60000) }
    expect(focus.finishIfDue(data, T + 99 * 3600000)).toBeNull()
    data = { ...data, ...focus.stop(data, T + 65 * 60000) }
    expect(data.sessions.map((session) => session.minutes)).toEqual([15])
    expect(focus.stop({ run: { startedAt: T, before: 0, length: null }, sessions: [] }, T + 20000).sessions).toEqual([])
  })

  it('التركيز: المدة المحددة تنتهي في وقتها ولو فُتح التطبيق بعدها', () => {
    let data = { ...focus.DATA.defaults, length: 30 }
    data = { ...data, ...focus.play(data, T) }
    expect(focus.finishIfDue(data, T + 29 * 60000)).toBeNull()
    expect(focus.finishIfDue(data, T + 500 * 60000)).toMatchObject({ run: null, ended: T + 30 * 60000, sessions: [{ minutes: 30 }] })
  })

  it('المواعيد: التذكير قبلها بساعة، وينتهي بعد يوم', () => {
    const items = [{ id: '1', title: 'طبيب', day: TODAY, time: '10:00', place: '', before: 60, setAt: 0 }]
    const at = atTime(TODAY, '09:00')
    expect(appointments.alerts({ items }, at - 1)).toHaveLength(0)
    expect(appointments.alerts({ items }, at)).toHaveLength(1)
    expect(appointments.alerts({ items }, at + 2 * 86400000)).toHaveLength(0)
    expect(appointments.alerts({ items: [{ ...items[0], before: null }] }, at)).toHaveLength(0)
  })
})

it('اليوم بتوقيت الجهاز', () => {
  expect(toDay(new Date(2026, 11, 22, 0, 5))).toBe(TODAY)
})

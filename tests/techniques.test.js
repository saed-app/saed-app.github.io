import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { atTime } from '../src/core/dates.js'
import { GROUPS } from '../src/tools/groups.js'
import { tools } from '../src/tools/registry.js'
import { moveStep, tickStep } from '../src/tools/checklists/views.jsx'
import { closedStreak } from '../src/tools/dayplan/views.jsx'
import { rank } from '../src/tools/decision/views.jsx'
import * as flowtime from '../src/tools/flowtime/views.jsx'
import { frogStreak } from '../src/tools/frog/views.jsx'
import { dayList, swap } from '../src/tools/ivylee/views.jsx'
import { summary } from '../src/tools/meetings/views.jsx'
import { analyze } from '../src/tools/pareto/views.jsx'
import * as prime from '../src/tools/prime/views.jsx'
import { projectTasks } from '../src/tools/projects/views.jsx'
import { periodKey } from '../src/tools/three/views.jsx'
import * as timeblock from '../src/tools/timeblock/logic.js'
import * as waiting from '../src/tools/waiting/logic.js'
import * as weekly from '../src/tools/weekly/views.jsx'
import { rootOf } from '../src/tools/whys/views.jsx'
import { report } from '../src/tools/wins/views.jsx'

const TODAY = '2026-12-22'

describe('سجل الأدوات', () => {
  it('لكل أداة قسم معروف في المتجر، ولكل تقنية خطوات استخدام', () => {
    const groups = GROUPS.map((group) => group.value)
    for (const tool of tools) expect(groups, tool.id).toContain(tool.group)
    // الكلاسيكية قبل 20 في الترتيب، والتقنيات بعدها
    for (const tool of tools.filter((item) => item.order >= 20)) expect(tool.how?.length, tool.id).toBeGreaterThan(1)
    expect(new Set(tools.map((tool) => tool.order)).size).toBe(tools.length)
  })

  it('الأيقونة البيضاء واضحة فوق لون كل أداة', () => {
    const light = (hex) => {
      const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    for (const tool of tools) expect(1.05 / (light(tool.color) + 0.05), tool.id).toBeGreaterThanOrEqual(3)
  })

  it('لا لون مباشر في تنسيق الأدوات', () => {
    expect(readFileSync(join(process.cwd(), 'src/styles/tools.css'), 'utf8')).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  })
})

describe('الأولويات', () => {
  it('80/20: يحدد القليل الذي يصنع أغلب النتيجة', () => {
    const items = [5, 60, 25, 10].map((value) => ({ id: String(value), text: String(value), value }))
    expect(analyze(items, 80).filter((row) => row.vital).map((row) => row.value)).toEqual([60, 25])
    expect(analyze(items, 80).map((row) => row.percent)).toEqual([60, 25, 10, 5])
    expect(analyze([{ id: 'a', text: 'أ', value: 0 }], 80)[0]).toMatchObject({ vital: false, percent: 0 })
  })

  it('ست مهام: التبديل يغيّر الترتيب فقط', () => {
    let items = [['a', TODAY, 1], ['b', TODAY, 2], ['c', '2026-12-23', 3]].map(([id, day, at]) => ({ id, in: { ivylee: { day, at } } }))
    const placeOf = () => Object.fromEntries(items.map((item) => [item.id, item.in.ivylee]))
    swap({ data: { place: placeOf() }, setItems: (change) => { items = change(items) } }, 'a', 'b')
    expect(dayList(items, placeOf(), TODAY).map((item) => item.id)).toEqual(['b', 'a'])
  })

  it('الأصعب أولاً: اليوم الذي لم ينته لا يقطع الأيام المتتالية', () => {
    const done = { doneAt: 1 }
    expect(frogStreak({ '2026-12-20': done, '2026-12-21': done, [TODAY]: { doneAt: null } }, TODAY)).toBe(2)
    expect(closedStreak({ '2026-12-20': { closedAt: 1 }, [TODAY]: { closedAt: 1 } }, TODAY)).toBe(1)
  })
})

describe('الوقت', () => {
  it('التدفق: الراحة على قدر العمل، وأقل من دقيقة لا يُحسب', () => {
    const data = { ...flowtime.DATA.defaults, phase: 'work', startedAt: 0, topic: ' عرض ' }
    const after = flowtime.endWork(data, 50 * 60000)
    expect(after).toMatchObject({ phase: 'break', breakMs: 10 * 60000, sessions: [{ minutes: 50, topic: 'عرض' }] })
    expect(flowtime.endWork(data, 20000).phase).toBeNull()
    expect(flowtime.alerts({ ...data, ...after })[0].at).toBe(60 * 60000)
  })

  it('تقسيم اليوم: يكشف التعارض، ويقترح أول وقت فارغ', () => {
    const items = [{ id: 'a', day: TODAY, title: 'أ', kind: 'deep', from: '08:00', to: '10:00', setAt: 0 }]
    expect(timeblock.clash(items, { id: null, day: TODAY, from: '09:30', to: '11:00' })?.id).toBe('a')
    expect(timeblock.clash(items, { id: null, day: TODAY, from: '10:00', to: '11:00' })).toBeUndefined()
    expect(timeblock.freeSlot(items, TODAY, { start: 8, end: 17 })).toEqual({ from: '10:00', to: '11:00' })
    expect(timeblock.hoursShown([{ from: '06:30', to: '07:00' }], { start: 8, end: 10 })).toEqual([6, 7, 8, 9])
    const at = atTime(TODAY, '08:00')
    expect(timeblock.alerts({ items, remind: true }, at)).toHaveLength(1)
    expect(timeblock.alerts({ items, remind: true }, atTime(TODAY, '10:00'))).toHaveLength(0)
  })

  it('ساعات نشاطك: أفضل ساعتين متتاليتين', () => {
    const rows = prime.averages({ a: { 9: 3, 10: 5, 11: 4 }, b: { 9: 1, 10: 5, 11: 5 } }, 8, 13)
    expect(prime.bestWindow(rows)).toMatchObject({ from: 10, to: 12, value: 4.75 })
    expect(prime.bestWindow([{ hour: 8, count: 0, value: 0 }])).toBeNull()
  })
})

describe('سير العمل والمراجعة', () => {
  it('بانتظار الرد: السؤال مرة أخرى يؤخر المتابعة ويزيد العدد', () => {
    const items = waiting.saveWaiting([], { id: null, what: ' العقد ', who: 'سعد', day: TODAY }, TODAY)
    expect(items[0]).toMatchObject({ what: 'العقد', since: TODAY, asked: 0 })
    expect(waiting.askAgain(items, items[0].id, TODAY, 3)[0]).toMatchObject({ day: '2026-12-25', asked: 1 })
    const old = [{ ...items[0], setAt: 0 }]
    expect(waiting.alerts({ items: old, time: '09:00' }, atTime(TODAY, '09:00'))).toHaveLength(1)
    expect(waiting.alerts({ items: [{ ...old[0], doneDay: TODAY }], time: '09:00' }, atTime(TODAY, '09:00'))).toHaveLength(0)
  })

  it('الإجراءات: كل إكمال يُحسب مرة، والرجوع عنه يلغيه', () => {
    let list = { steps: [{ id: 'a' }, { id: 'b' }], checked: [], runs: [] }
    list = { ...list, ...tickStep(list, 'a') }
    expect(list.runs).toHaveLength(0)
    list = { ...list, ...tickStep(list, 'b') }
    expect(list.runs).toHaveLength(1)
    list = { ...list, ...tickStep(list, 'b') }
    expect(list.runs).toHaveLength(0)
    expect(moveStep([1, 2, 3], 0, 1)).toEqual([2, 1, 3])
  })

  it('المشاريع: الخطوة التالية أول مهمة مفتوحة', () => {
    const items = [{ id: 'a', doneAt: 1 }, { id: 'b', doneAt: null }, { id: 'c', doneAt: null }]
    const place = { a: { spot: 'p', at: 1 }, b: { spot: 'p', at: 3 }, c: { spot: 'p', at: 2 } }
    expect(projectTasks(items, place, 'p')).toMatchObject({ done: 1, next: { id: 'c' } })
  })

  it('الاجتماعات والإنجازات: النص المنسوخ', () => {
    const meeting = { title: 'خطة الربع', who: 'سعد', decisions: [{ text: 'نبدأ الأحد' }], actions: [] }
    expect(summary(meeting, 'الثلاثاء')).toBe('خطة الربع (الثلاثاء)\nالحضور: سعد\n\nالقرارات:\n- نبدأ الأحد')
    expect(report([{ day: TODAY, text: 'إطلاق الموقع', impact: 'زاد الطلبات 20%' }])).toContain('- إطلاق الموقع: زاد الطلبات 20%')
  })

  it('مراجعة الأسبوع: تذكّر في يومها، ولا تذكّر بعد إكمالها', () => {
    const data = { ...weekly.DATA.defaults, day: 2, time: '14:00' }
    const at = atTime(TODAY, '14:00')
    expect(weekly.alerts(data, at)).toHaveLength(1)
    expect(weekly.alerts(data, at - 60000)).toHaveLength(0)
    expect(weekly.alerts({ ...data, weeks: { '2026-12-20': { doneAt: at - 3600000 } } }, at)).toHaveLength(0)
  })

  it('ثلاث نتائج: لكل مدة مفتاحها', () => {
    expect(['day', 'week', 'month', 'year'].map((level) => periodKey(level, TODAY, 'sunday'))).toEqual(['day:2026-12-22', 'week:2026-12-20', 'month:2026-12', 'year:2026'])
  })
})

describe('القرارات', () => {
  it('الوزن يغيّر النتيجة، والتقييم الناقص لا يُعد مكتملاً', () => {
    const base = { options: [{ id: 'x' }, { id: 'y' }], criteria: [{ id: 'price', weight: 1 }, { id: 'quality', weight: 3 }] }
    const scores = { 'x:price': 5, 'x:quality': 2, 'y:price': 2, 'y:quality': 4 }
    expect(rank({ ...base, scores }, 5).map((row) => [row.id, row.percent, row.complete])).toEqual([['y', 70, true], ['x', 55, true]])
    expect(rank({ ...base, scores: { 'x:price': 5 } }, 5)[0].complete).toBe(false)
  })

  it('لماذا: آخر جواب مكتوب هو السبب الأقرب', () => {
    expect(rootOf({ answers: ['تأخر المورد', ' لم نتابعه ', ''] })).toBe('لم نتابعه')
    expect(rootOf({ answers: [''] })).toBeNull()
  })
})

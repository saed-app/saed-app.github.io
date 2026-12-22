import { atTime, toDay } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'
import { SECTIONS } from './texts.js'

export const DATA = {
  key: 'tool:adhkar',
  // counts: عدّ اليوم فقط { day, morning: { kursi: 1 } }، و done: { '2026-12-22': { morning: عدد المرات } }
  defaults: {
    counts: { day: null },
    done: {},
    custom: [],
    morningTime: '06:00',
    eveningTime: '17:00',
    remind: false,
    setAt: 0,
  },
}

export function sectionsOf(custom) {
  return [...SECTIONS, { id: 'custom', label: 'أذكاري', items: custom }]
}

export const countsOn = (data, day, section) => (data.counts.day === day ? (data.counts[section] ?? {}) : {})

export const isSectionDone = (items, counts) => items.length > 0 && items.every((item) => (counts[item.id] ?? 0) >= item.count)

export function countOne(data, section, item, day) {
  const today = data.counts.day === day ? data.counts : { day }
  const before = today[section.id] ?? {}
  if ((before[item.id] ?? 0) >= item.count) return null
  const after = { ...before, [item.id]: (before[item.id] ?? 0) + 1 }
  const patch = { counts: { ...today, [section.id]: after } }
  if (isSectionDone(section.items, after)) {
    const doneToday = data.done[day] ?? {}
    patch.done = { ...data.done, [day]: { ...doneToday, [section.id]: (doneToday[section.id] ?? 0) + 1 } }
  }
  return patch
}

export const restart = (data, section, day) => ({ counts: { ...(data.counts.day === day ? data.counts : { day }), [section]: {} } })

export function saveDhikr(custom, draft, count) {
  const item = { text: draft.text.trim(), count }
  if (!draft.id) return [...custom, { ...item, id: newId() }]
  return custom.map((other) => (other.id === draft.id ? { ...other, ...item } : other))
}

export function alerts({ remind, morningTime, eveningTime, done, setAt }, now) {
  if (!remind) return []
  const today = toDay(new Date(now))
  const evening = atTime(today, eveningTime)
  return [
    // بعد دخول وقت المساء لا نذكّر بأذكار الصباح
    { id: 'morning', at: atTime(today, morningTime), end: evening, title: 'أذكار الصباح' },
    { id: 'evening', at: evening, end: Infinity, title: 'أذكار المساء' },
  ]
    .filter((item) => item.at <= now && now < item.end && item.at >= setAt && !done[today]?.[item.id])
    .map((item) => ({ id: `adhkar:${item.id}:${today}`, at: item.at, title: item.title, text: 'حان وقتها.' }))
}

import { atTime, toDay } from '../../core/dates.js'

export const DATA = {
  key: 'tool:water',
  // days: { '2026-12-22': عدد الأكواب }
  defaults: { days: {}, goal: 8, cup: 250, remind: false, every: 2, from: '09:00', to: '21:00', setAt: 0, lastAt: 0 },
}

export const EVERY = [
  { value: 1, label: 'كل ساعة' },
  { value: 2, label: 'كل ساعتين' },
  { value: 3, label: 'كل 3 ساعات' },
]

export const setCups = (state, day, cups) => ({
  days: { ...state.days, [day]: Math.min(40, Math.max(0, cups)) },
  lastAt: cups > (state.days[day] ?? 0) ? Date.now() : state.lastAt,
})

// أيام متتالية وصل فيها إلى هدفه. اليوم الذي لم ينته لا يقطعها
export function goalStreak(days, goal, list) {
  const reached = list.map((day) => (days[day] ?? 0) >= goal)
  if (!reached.at(-1)) reached.pop()
  const missed = reached.lastIndexOf(false)
  return reached.length - 1 - missed
}

export function alerts({ days, goal, remind, every, from, to, setAt, lastAt }, now) {
  if (!remind) return []
  const today = toDay(new Date(now))
  if ((days[today] ?? 0) >= goal) return []
  const size = every * 3600000
  const start = atTime(today, from)
  if (now < start || now > atTime(today, to) + 60000) return []
  const at = start + Math.floor((now - start) / size) * size
  // من شرب قبل قليل لا يحتاج تذكيراً
  if (at < setAt || lastAt > at - 20 * 60000) return []
  return [{ id: `water:${at}`, at, title: 'اشرب كوب ماء', text: `شربت ${days[today] ?? 0} من ${goal} اليوم.` }]
}

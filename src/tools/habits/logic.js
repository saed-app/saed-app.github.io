import { addDays, atTime, formatTime, toDay, weekdayOf } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'

export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

export const DATA = {
  key: 'tool:habits',
  // log: { معرّف العادة: { '2026-12-22': true } }
  defaults: { habits: [], log: {}, sound: 'morning', scene: 'dawn' },
}

export const SCENES = [
  { value: 'dawn', label: 'فجر' },
  { value: 'sea', label: 'بحر' },
  { value: 'palms', label: 'واحة' },
]

export const emptyHabit = () => ({ id: null, name: '', days: EVERY_DAY, time: null })

export function saveHabit(habits, draft, today) {
  const now = Date.now()
  const habit = { ...draft, name: draft.name.trim() }
  if (!draft.id) return [...habits, { ...habit, id: newId(), since: today, setAt: now }]
  return habits.map((item) => (item.id === draft.id ? { ...item, ...habit, setAt: item.time === habit.time ? item.setAt : now } : item))
}

export const isDue = (habit, day) => habit.days.includes(weekdayOf(day))
export const isDone = (log, habit, day) => Boolean(log[habit.id]?.[day])

export function setDone(log, id, day, done) {
  const days = { ...log[id] }
  if (done) days[day] = true
  else delete days[day]
  return { ...log, [id]: days }
}

// أيام متتالية من أيام العادة. اليوم الذي لم ينته لا يقطعها
export function streak(log, habit, today) {
  const done = log[habit.id] ?? {}
  const first = Object.keys(done).sort()[0]
  if (!first) return 0
  let count = done[today] ? 1 : 0
  for (let day = addDays(today, -1); day >= first; day = addDays(day, -1)) {
    if (done[day]) count += 1
    else if (isDue(habit, day)) break
  }
  return count
}

// كم مرة أُنجزت من أيامها في هذه المدة، دون الأيام القادمة وما قبل إنشائها
export function rate(log, habit, days, today) {
  const past = days.filter((day) => day <= today)
  const done = past.filter((day) => isDone(log, habit, day)).length
  const due = past.filter((day) => isDone(log, habit, day) || (day >= habit.since && isDue(habit, day))).length
  return { done, due, percent: due ? Math.round((done / due) * 100) : 0 }
}

export function totalRate(log, habits, days, today) {
  const all = habits.map((habit) => rate(log, habit, days, today))
  const done = all.reduce((sum, item) => sum + item.done, 0)
  const due = all.reduce((sum, item) => sum + item.due, 0)
  return { done, due, percent: due ? Math.round((done / due) * 100) : 0 }
}

const LATE_MS = 30 * 60000

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ habits }, days) => habits.filter((habit) => habit.time).flatMap((habit) => days.map((day) => atTime(day, habit.time)))

export function alerts({ habits, log, sound, scene }, now, store) {
  const today = toDay(new Date(now))
  return habits
    .filter((habit) => habit.time && isDue(habit, today) && !isDone(log, habit, today))
    .map((habit) => ({ habit, at: atTime(today, habit.time) }))
    .filter(({ habit, at }) => at <= now && at >= habit.setAt - 60000)
    .map(({ habit, at }) => ({
      id: `habit:${habit.id}:${today}`,
      at,
      title: habit.name,
      text: now - at < LATE_MS ? `حان وقتها، ${formatTime(habit.time)}` : `كان وقتها ${formatTime(habit.time)}`,
      kind: now - at < LATE_MS ? 'alarm' : 'notice',
      sound,
      scene,
      doneLabel: 'أنجزتها',
      onDone: () => store.update((state) => ({ log: setDone(state.log, habit.id, today, true) })),
    }))
}

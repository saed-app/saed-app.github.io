import { atTime, formatTime, nextRepeat, weekOf } from '../../core/dates.js'
import { isResting, isTasksPlace, placesOf } from '../../core/taskPlaces.js'
import { newId } from '../../core/toolData.js'

export const DATA = {
  key: 'tool:tasks',
  defaults: { items: [], remindTime: '09:00', keepDone: false },
}

export const REPEATS = [
  { value: null, label: 'مرة واحدة' },
  { value: 'daily', label: 'كل يوم' },
  { value: 'weekly', label: 'كل أسبوع' },
  { value: 'monthly', label: 'كل شهر' },
  { value: 'yearly', label: 'كل سنة' },
]

export const emptyTask = () => ({ id: null, text: '', note: '', day: null, time: null, repeat: null, fixed: false })

// الثابتة بلا موعد ولا تذكير ولا تكرار بتاريخ
export const FIXED = { fixed: true, day: null, time: null, repeat: null }

export function saveTask(items, draft, today) {
  const now = Date.now()
  // التذكير والتكرار يحتاجان يوماً يبدآن منه
  const day = draft.fixed ? null : draft.day ?? (draft.repeat || draft.time ? today : null)
  const task = { ...draft, text: draft.text.trim(), note: draft.note.trim(), day, ...(draft.fixed ? FIXED : {}) }
  if (!draft.id) return [...items, { ...task, id: newId(), repeatFrom: day, createdAt: now, setAt: now, doneAt: null }]
  return items.map((item) => {
    if (item.id !== draft.id) return item
    const moved = item.day !== day || item.time !== task.time
    return { ...item, ...task, repeatFrom: item.day === day ? item.repeatFrom : day, setAt: moved ? now : item.setAt }
  })
}

// المهمة المتكررة لا تختفي: تُسجّل نسخة منجزة، وتنتقل هي إلى موعدها التالي.
// والتقنيات تبقى فيها النسخة المنجزة، أما الموعد التالي ففي «المهام» وحدها
export function completeTask(items, id, today) {
  const now = Date.now()
  const task = items.find((item) => item.id === id)
  if (!task) return items
  const copy = `${id}-${now}`
  if (task.fixed) {
    // في الخطط اليومية تُحسب النسخة المنجزة من خطة هذا اليوم
    const places = Object.fromEntries(Object.entries(placesOf(task)).map(([place, spot]) => [place, 'day' in spot ? { ...spot, day: today } : spot]))
    return [
      ...items.map((item) => (item.id === id ? { ...item, doneOn: today, lastDone: { copy } } : item)),
      { ...task, id: copy, of: id, in: places, doneAt: now, doneOn: undefined, lastDone: undefined },
    ]
  }
  if (!task.repeat) return items.map((item) => (item.id === id ? { ...item, doneAt: now, lastDone: undefined } : item))
  const after = task.day > today ? task.day : today
  const next = nextRepeat(task.repeatFrom ?? task.day, task.repeat, after)
  return [
    ...items.map((item) => (item.id === id ? { ...item, day: next, setAt: now, in: Object.fromEntries(Object.entries(placesOf(task)).filter(([place]) => isTasksPlace(place))), lastDone: { copy, day: task.day, in: task.in } } : item)),
    { ...task, id: copy, of: id, repeat: null, doneAt: now, lastDone: undefined },
  ]
}

export function undoComplete(items, id) {
  const task = items.find((item) => item.id === id)
  const last = task?.lastDone
  if (!last) return items.map((item) => (item.id === id ? { ...item, doneAt: null } : item))
  return items
    .filter((item) => item.id !== last.copy)
    .map((item) => {
      if (item.id !== id) return item
      return item.fixed ? { ...item, doneOn: undefined, lastDone: undefined } : { ...item, day: last.day, in: last.in, lastDone: undefined }
    })
}

// إلغاء إنجاز من التقرير. نسخة المهمة المتكررة أو الثابتة لا ترجع مهمة ثانية، فأصلها ما زال في القائمة
export function reopenTask(items, id) {
  const source = items.find((item) => item.id === items.find((copy) => copy.id === id)?.of)
  if (!source) return items.map((item) => (item.id === id ? { ...item, doneAt: null } : item))
  return source.lastDone?.copy === id ? undoComplete(items, source.id) : items.filter((item) => item.id !== id)
}

export function moveTask(items, id, day) {
  return items.map((item) =>
    item.id === id
      ? { ...item, day, repeatFrom: day, time: day ? item.time : null, repeat: day ? item.repeat : null, setAt: Date.now() }
      : item,
  )
}

const byTime = (a, b) => (a.day ?? '9').localeCompare(b.day ?? '9') || (a.time ?? '99').localeCompare(b.time ?? '99') || a.createdAt - b.createdAt

export function groupTasks(items, today) {
  const open = items.filter((item) => !item.doneAt && !isResting(item, today)).sort(byTime)
  return {
    late: open.filter((item) => item.day && item.day < today),
    today: open.filter((item) => item.fixed || item.day === today),
    next: open.filter((item) => item.day > today),
    someday: open.filter((item) => !item.day && !item.fixed),
    done: items.filter((item) => item.doneAt).sort((a, b) => b.doneAt - a.doneAt),
  }
}

export function taskStats(items, today, weekStart) {
  const start = atTime(today)
  const week = weekOf(today, weekStart)
  const doneOn = (day) => items.filter((item) => item.doneAt >= atTime(day) && item.doneAt < atTime(day) + 86400000).length
  return {
    today: items.filter((item) => item.doneAt >= start).length,
    week: week.map((day) => ({ day, value: doneOn(day) })),
    late: groupTasks(items, today).late.length,
  }
}

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => items.filter((item) => !item.doneAt && item.day && item.time).map((item) => atTime(item.day, item.time))

export function alerts({ items }, now) {
  return items
    .filter((item) => !item.doneAt && item.day && item.time)
    .map((item) => ({ item, at: atTime(item.day, item.time) }))
    .filter(({ item, at }) => at <= now && at >= item.setAt - 60000)
    .map(({ item, at }) => ({ id: `task:${item.id}:${at}`, at, title: item.text, text: item.note || 'حان وقتها.', profile: Object.keys(placesOf(item)).find(isTasksPlace)?.split('@')[1] ?? null }))
}

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items }, today) =>
  groupTasks(items, today).next.flatMap(({ id, text, day, time, ...task }) => {
    const place = Object.keys(placesOf(task)).find(isTasksPlace)
    return place ? [{ id, day, time, title: text, note: time ? formatTime(time) : 'مهمة', profile: place.split('@')[1] ?? null }] : []
  })

import { atTime, formatTime, relativeDay, toDay } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'

export const DATA = { key: 'tool:appointments', defaults: { items: [], before: 60 } }

export const BEFORE = [
  { value: null, label: 'دون تذكير' },
  { value: 0, label: 'وقت الموعد' },
  { value: 15, label: 'قبلها بربع ساعة' },
  { value: 60, label: 'قبلها بساعة' },
  { value: 1440, label: 'قبلها بيوم' },
]

export const emptyAppointment = (day, before) => ({ id: null, title: '', day, time: '10:00', place: '', note: '', before })

export function saveAppointment(items, draft) {
  const now = Date.now()
  const item = { ...draft, title: draft.title.trim(), place: draft.place.trim(), note: draft.note.trim() }
  if (!draft.id) return [...items, { ...item, id: newId(), setAt: now }]
  return items.map((other) => {
    if (other.id !== draft.id) return other
    const same = other.day === item.day && other.time === item.time && other.before === item.before
    return { ...other, ...item, setAt: same ? other.setAt : now }
  })
}

const byTime = (a, b) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time)

export const onDay = (items, day) => items.filter((item) => item.day === day).sort(byTime)
export const upcoming = (items, now) => items.filter((item) => atTime(item.day, item.time) >= now).sort(byTime)

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => items.filter((item) => item.before !== null).map((item) => atTime(item.day, item.time) - item.before * 60000)

export function alerts({ items }, now) {
  const today = toDay(new Date(now))
  return items
    .filter((item) => item.before !== null)
    .map((item) => {
      const starts = atTime(item.day, item.time)
      return { item, starts, at: starts - item.before * 60000 }
    })
    // موعد أُضيف بعد وقت تذكيره لا يحتاج تذكيراً، والموعد الذي مضى عليه يوم انتهى أمره
    .filter(({ item, starts, at }) => at <= now && at >= item.setAt - 60000 && now < starts + 86400000)
    .map(({ item, starts, at }) => ({
      id: `appointment:${item.id}:${at}`,
      at,
      title: item.title,
      text: [`${starts < now ? 'كان موعدك' : 'موعدك'} ${relativeDay(item.day, today)} ${formatTime(item.time)}`, item.place].filter(Boolean).join('، '),
    }))
}

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items }, today) =>
  items.filter((item) => item.day > today).map(({ id, day, time, title }) => ({ id, day, time, title, note: formatTime(time) }))

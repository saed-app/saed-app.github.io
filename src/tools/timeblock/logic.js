import { atTime } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'

export const DATA = { key: 'tool:timeblock', defaults: { items: [], start: 8, end: 17, remind: true } }

export const KINDS = [
  { value: 'deep', label: 'عمل عميق', tone: 'accent' },
  { value: 'meeting', label: 'اجتماعات', tone: 'ink' },
  { value: 'light', label: 'رسائل ومتابعة', tone: 'plain' },
  { value: 'rest', label: 'راحة', tone: 'soft' },
]

export const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
export const toTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export const onDay = (items, day) => items.filter((item) => item.day === day).sort((a, b) => a.from.localeCompare(b.from))

export const clash = (items, draft) =>
  items.find((item) => item.id !== draft.id && item.day === draft.day && item.from < draft.to && draft.from < item.to)

// أول ساعة فارغة بعد وقت معين
export function freeSlot(items, day, { start, end }, after = 0) {
  const busy = onDay(items, day)
  for (let from = Math.max(start * 60, Math.ceil(after / 30) * 30); from + 30 <= Math.min(24 * 60 - 1, end * 60); from += 30) {
    const until = Math.min(from + 60, 23 * 60 + 59)
    if (!clash(busy, { id: null, day, from: toTime(from), to: toTime(until) })) return { from: toTime(from), to: toTime(until) }
  }
  return { from: toTime(start * 60), to: toTime(start * 60 + 60) }
}

export function saveBlock(items, draft) {
  const block = { ...draft, title: draft.title.trim(), setAt: Date.now() }
  return draft.id ? items.map((item) => (item.id === draft.id ? block : item)) : [...items, { ...block, id: newId() }]
}

// الساعات المعروضة تتسع لأي فترة خارج دوامك
export function hoursShown(blocks, { start, end }) {
  const from = Math.min(start, ...blocks.map((block) => Math.floor(toMinutes(block.from) / 60)))
  const to = Math.max(end, ...blocks.map((block) => Math.ceil(toMinutes(block.to) / 60)))
  return Array.from({ length: to - from }, (_, index) => from + index)
}

export function minutesByKind(items) {
  return KINDS.map((kind) => ({
    key: kind.value,
    label: kind.label,
    value: items.filter((item) => item.kind === kind.value).reduce((sum, item) => sum + toMinutes(item.to) - toMinutes(item.from), 0),
  }))
}

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => items.map((item) => atTime(item.day, item.from))

export function alerts({ items, remind }, now) {
  if (!remind) return []
  return items
    .map((item) => ({ item, at: atTime(item.day, item.from) }))
    // بداية فترة انتهت لا تفيد
    .filter(({ item, at }) => at <= now && at >= item.setAt - 60000 && now < atTime(item.day, item.to))
    .map(({ item, at }) => ({ id: `block:${item.id}:${at}`, at, title: item.title, text: 'بدأت هذه الفترة الآن.' }))
}

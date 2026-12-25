import { addDays, atTime } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'

export const DATA = { key: 'tool:waiting', defaults: { items: [], again: 3, time: '09:00' } }

export function saveWaiting(items, draft, today) {
  const item = { ...draft, what: draft.what.trim(), who: draft.who.trim(), setAt: Date.now() }
  if (!draft.id) return [...items, { ...item, id: newId(), since: today, asked: 0, doneDay: null }]
  return items.map((old) => (old.id === draft.id ? { ...old, ...item } : old))
}

// سألته مرة أخرى: يزيد العدد ويتأخر موعد المتابعة
export const askAgain = (items, id, today, days) =>
  items.map((item) => (item.id === id ? { ...item, asked: item.asked + 1, day: addDays(today, days), setAt: Date.now() } : item))

export const openItems = (items) => items.filter((item) => !item.doneDay).sort((a, b) => a.day.localeCompare(b.day))

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items, time }) => openItems(items).map((item) => atTime(item.day, time))

export function alerts({ items, time }, now) {
  return openItems(items)
    .map((item) => ({ item, at: atTime(item.day, time) }))
    .filter(({ item, at }) => at <= now && at >= item.setAt - 60000)
    .map(({ item, at }) => ({ id: `waiting:${item.id}:${at}`, at, title: `تابع ${item.who}`, text: item.what }))
}

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items }, today) => openItems(items).filter((item) => item.day > today).map(({ id, day, who }) => ({ id, day, title: who, note: 'متابعة' }))

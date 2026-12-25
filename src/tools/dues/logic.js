import { atTime, monthKey } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'
import { formatNumber, parseNumber } from '../../core/words.js'
import { sum } from '../expenses/logic.js'

// items: { id, kind: 'in' لك عند غيرك أو 'out' عليك لغيرك، who, amount, day أو null، note, project, payments: [{ id, amount, day }], setAt }
export const DATA = { key: 'tool:dues', defaults: { items: [], currency: 'ريال', remind: true } }

export const KINDS = [
  { value: 'in', label: 'لك عند غيرك' },
  { value: 'out', label: 'عليك لغيرك' },
]

export const emptyDue = () => ({ id: null, kind: 'in', who: '', amount: '', day: null, note: '', project: null, payments: [] })

const round = (value) => Math.round(value * 100) / 100
export const paidOf = (item) => sum(item.payments)
export const leftOf = (item) => Math.max(0, round(item.amount - paidOf(item)))

export function saveDue(items, draft) {
  const item = { ...draft, who: draft.who.trim(), note: draft.note.trim(), amount: round(parseNumber(draft.amount)) }
  if (!draft.id) return [...items, { ...item, id: newId(), setAt: Date.now() }]
  return items.map((old) => (old.id === draft.id ? { ...old, ...item, setAt: old.day === item.day ? old.setAt : Date.now() } : old))
}

export const addPayment = (items, id, amount, day) =>
  items.map((item) => (item.id === id ? { ...item, payments: [...item.payments, { id: newId(), amount: round(parseNumber(amount)), day }] } : item))

// الأقرب موعداً أولاً، وما ليس له موعد آخرها
const byDay = (a, b) => (a.day ?? '9999').localeCompare(b.day ?? '9999') || a.setAt - b.setAt
export const openDues = (items, kind) => items.filter((item) => leftOf(item) > 0 && (!kind || item.kind === kind)).sort(byDay)

const lastPaid = (item) => item.payments.reduce((last, payment) => (payment.day > last ? payment.day : last), '')
export const settledDues = (items) => items.filter((item) => leftOf(item) === 0).sort((a, b) => lastPaid(b).localeCompare(lastPaid(a)))

export const totalLeft = (items, kind) => round(openDues(items, kind).reduce((total, item) => total + leftOf(item), 0))
export const paidInMonth = (items, kind, day) =>
  sum(items.filter((item) => item.kind === kind).flatMap((item) => item.payments).filter((payment) => monthKey(payment.day) === monthKey(day)))

export function byPerson(items, kind) {
  const totals = new Map()
  for (const item of openDues(items, kind)) totals.set(item.who, round((totals.get(item.who) ?? 0) + leftOf(item)))
  return [...totals].map(([label, value]) => ({ key: label, label, value })).sort((a, b) => b.value - a.value)
}

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => openDues(items).filter((item) => item.day).map((item) => atTime(item.day, '09:00'))

export function alerts({ items, currency, remind }, now) {
  if (!remind) return []
  return openDues(items)
    .filter((item) => item.day)
    .map((item) => ({ item, at: atTime(item.day, '09:00') }))
    // ما أُضيف بعد وقت تذكيره لا يحتاج تذكيراً
    .filter(({ item, at }) => at <= now && at >= item.setAt - 60000)
    .map(({ item, at }) => ({ id: `due:${item.id}:${at}`, at, title: `موعد الدفع: ${item.who}`, text: `${item.kind === 'in' ? 'بقي لك' : 'بقي عليك'} ${formatNumber(leftOf(item))} ${currency}` }))
}

export const forProject = ({ items }, id) => ({
  rows: items
    .filter((item) => item.project === id)
    .sort(byDay)
    .map((item) => ({ id: item.id, title: `${item.kind === 'in' ? 'لك' : 'عليك'}: ${item.who}${leftOf(item) ? '' : '، اكتمل'}`, day: item.day, amount: leftOf(item) || item.amount })),
})

// لعمود الرئيسية على اللابتوب (انظر components/WorkSide.jsx). ما كان صفراً لا يظهر
export const money = ({ items, currency }, today) =>
  [
    ['دفعات وصلتك هذا الشهر', paidInMonth(items, 'in', today)],
    ['بقي لك', totalLeft(items, 'in')],
    ['بقي عليك', totalLeft(items, 'out')],
  ]
    .filter(([, amount]) => amount > 0)
    .map(([label, amount]) => ({ label, value: `${formatNumber(amount)} ${currency}` }))

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items, currency }, today) =>
  openDues(items)
    .filter((item) => item.day > today)
    .map((item) => ({ id: item.id, day: item.day, title: item.who, note: `${item.kind === 'in' ? 'لك' : 'عليك'} ${formatNumber(leftOf(item))} ${currency}` }))

import { addMonths, monthKey } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'
import { formatNumber, parseNumber } from '../../core/words.js'

export const DATA = {
  key: 'tool:expenses',
  defaults: {
    items: [],
    budget: 0,
    currency: 'ريال',
    categories: ['طعام', 'مواصلات', 'فواتير', 'البيت', 'صحة', 'ترفيه', 'أخرى'],
    incomeCategories: ['مبيعات', 'خدمات', 'راتب', 'أخرى'],
  },
}

// kind: 'in' للدخل، وما سواه مصروف، فالمحفوظ من قبل كله مصروفات
export const isIncome = (item) => item.kind === 'in'
export const spentIn = (items) => items.filter((item) => !isIncome(item))
export const earnedIn = (items) => items.filter(isIncome)
export const profitOf = (items) => Math.round((sum(earnedIn(items)) - sum(spentIn(items))) * 100) / 100

export const emptyExpense = (day, category) => ({ id: null, kind: 'out', amount: '', category, note: '', day, project: null })

export const validAmount = (text) => (parseNumber(text) ?? 0) > 0

export function saveExpense(items, draft) {
  const item = { ...draft, amount: Math.round(parseNumber(draft.amount) * 100) / 100, note: draft.note.trim() }
  if (!draft.id) return [...items, { ...item, id: newId(), createdAt: Date.now() }]
  return items.map((other) => (other.id === draft.id ? { ...other, ...item } : other))
}

// الجمع بالهللات حتى لا تظهر كسور غريبة
export const sum = (items) => items.reduce((total, item) => total + Math.round(item.amount * 100), 0) / 100

export const forProject = ({ items, currency }, id) => {
  const list = items.filter((item) => item.project === id).sort((a, b) => b.day.localeCompare(a.day))
  return { amount: sum(spentIn(list)), income: sum(earnedIn(list)), currency, rows: list.map((item) => ({ id: item.id, title: item.note || item.category, day: item.day, amount: item.amount, ...(isIncome(item) ? { income: true } : {}) })) }
}

export const inMonth = (items, month) => items.filter((item) => monthKey(item.day) === monthKey(month))

// لعمود الرئيسية على اللابتوب (انظر components/WorkSide.jsx). ما كان صفراً لا يظهر
export const money = ({ items, currency }, today) => {
  const month = inMonth(items, today)
  return [
    ['دخلك هذا الشهر', sum(earnedIn(month))],
    ['صرفت هذا الشهر', sum(spentIn(month))],
  ]
    .filter(([, amount]) => amount > 0)
    .map(([label, amount]) => ({ label, value: `${formatNumber(amount)} ${currency}` }))
}

export function byCategory(items) {
  const names = [...new Set(items.map((item) => item.category))]
  return names.map((label) => ({ label, value: sum(items.filter((item) => item.category === label)) })).sort((a, b) => b.value - a.value)
}

export function byDay(items) {
  const days = [...new Set(items.map((item) => item.day))].sort().reverse()
  return days.map((day) => ({ day, items: items.filter((item) => item.day === day).sort((a, b) => b.createdAt - a.createdAt) }))
}

export const lastMonths = (items, month, count = 6) =>
  Array.from({ length: count }, (_, index) => addMonths(month, index - count + 1)).map((first) => ({ month: first, value: sum(inMonth(items, first)) }))

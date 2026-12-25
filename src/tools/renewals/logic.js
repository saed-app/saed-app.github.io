import { addDays, addMonths, atTime, daysBetween } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'
import { countAfter, countOf, parseNumber, WORDS } from '../../core/words.js'

// items: { id, title, category, day: يوم الانتهاء، months: يتجدد كل كم شهر، before: كم يوماً قبله نذكّر أو null، amount, note, project, setAt, history: [{ id, day, until, amount }] }
export const DATA = {
  key: 'tool:renewals',
  defaults: { items: [], before: 30, currency: 'ريال', categories: ['رخصة', 'إقامة', 'عقد', 'اشتراك', 'تأمين', 'أخرى'] },
}

export const BEFORE = [
  { value: null, label: 'دون تذكير' },
  { value: 7, label: 'قبله بأسبوع' },
  { value: 30, label: 'قبله بـ30 يوماً' },
  { value: 60, label: 'قبله بـ60 يوماً' },
  { value: 90, label: 'قبله بـ90 يوماً' },
]

export const PERIODS = [
  { value: 1, label: 'شهر' },
  { value: 3, label: '3 أشهر' },
  { value: 6, label: '6 أشهر' },
  { value: 12, label: 'سنة' },
  { value: 24, label: 'سنتين' },
  { value: 36, label: '3 سنوات' },
]

export const emptyRenewal = (today, data) => ({ id: null, title: '', category: data.categories[0] ?? 'أخرى', day: addDays(today, 30), months: 12, before: data.before, amount: '', note: '', project: null })

const amountOf = (text) => Math.round((parseNumber(text) ?? 0) * 100) / 100
// المبلغ اختياري: الفارغ مقبول، والمكتوب خطأً لا
export const goodAmount = (text) => !text.trim() || parseNumber(text) !== null

export function saveRenewal(items, draft) {
  const item = { ...draft, title: draft.title.trim(), note: draft.note.trim(), amount: amountOf(draft.amount) }
  if (!draft.id) return [...items, { ...item, id: newId(), setAt: Date.now(), history: [] }]
  return items.map((old) => (old.id === draft.id ? { ...old, ...item, setAt: old.day === item.day && old.before === item.before ? old.setAt : Date.now() } : old))
}

// الموعد القادم يُحسب من يوم الانتهاء لا من يوم التجديد، وإذا تأخر كثيراً فأول موعد لم يمض
export function nextDay({ day, months }, today) {
  let count = 1
  while (addMonths(day, count * months) <= today) count += 1
  return addMonths(day, count * months)
}

export const renew = (items, id, { until, amount }, today) =>
  items.map((item) =>
    item.id === id ? { ...item, day: until, amount: amountOf(amount), setAt: Date.now(), history: [...item.history, { id: newId(), day: today, until, amount: amountOf(amount) }] } : item,
  )

export const byDay = (items) => [...items].sort((a, b) => a.day.localeCompare(b.day))

// قريب: دخل وقت التذكير به، ومن دون تذكير فآخر 30 يوماً
export const isNear = (item, today) => daysBetween(today, item.day) <= (item.before ?? 30)

export function leftText(day, today) {
  const left = daysBetween(today, day)
  if (left === 0) return 'ينتهي اليوم'
  return left > 0 ? `بقي ${countOf(left, WORDS.day)}` : `انتهى منذ ${countAfter(-left, WORDS.day)}`
}

export const yearCost = (items) => Math.round(items.reduce((total, item) => total + (item.amount * 12) / item.months, 0))

// تذكير قبل الانتهاء، وآخر يوم الانتهاء نفسه
// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => items.filter((item) => item.before !== null).flatMap((item) => [addDays(item.day, -item.before), item.day].map((day) => atTime(day, '09:00')))

export function alerts({ items }, now) {
  return items
    .filter((item) => item.before !== null)
    .flatMap((item) => {
      const last = atTime(item.day, '09:00')
      const first = atTime(addDays(item.day, -item.before), '09:00')
      return [{ item, at: last, text: 'ينتهي اليوم.' }, ...(now < last ? [{ item, at: first, text: 'اقترب موعد تجديده.' }] : [])]
    })
    // ما أُضيف بعد وقت تذكيره لا يحتاج تذكيراً
    .filter(({ item, at }) => at <= now && at >= item.setAt - 60000)
    .map(({ item, at, text }) => ({ id: `renewal:${item.id}:${at}`, at, title: item.title, text: now >= atTime(addDays(item.day, 1)) ? 'انتهى ولم تجدده بعد.' : text }))
}

export const forProject = ({ items }, id) => ({
  rows: byDay(items.filter((item) => item.project === id)).map((item) => ({ id: item.id, title: item.title, day: item.day, ...(item.amount ? { amount: item.amount } : {}) })),
})

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
// والقريب منها يظهر مع اليوم
export const nextDays = ({ items }, today) => items.filter((item) => !isNear(item, today)).map(({ id, day, title }) => ({ id, day, title, note: 'تجديد' }))

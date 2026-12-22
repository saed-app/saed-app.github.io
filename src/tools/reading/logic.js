import { newId } from '../../core/toolData.js'
import { parseNumber } from '../../core/words.js'

export const DATA = {
  key: 'tool:reading',
  // log: { '2026-12-22': عدد الصفحات }
  defaults: { books: [], log: {}, goal: 10 },
}

export const emptyBook = () => ({ id: null, title: '', author: '', total: '', status: 'reading' })

export const STATUS = [
  { value: 'reading', label: 'أقرؤه الآن' },
  { value: 'later', label: 'سأقرؤه لاحقاً' },
]

export const validTotal = (text) => Number.isInteger(parseNumber(text)) && parseNumber(text) > 0

export function saveBook(books, draft) {
  const total = parseNumber(draft.total)
  const book = { title: draft.title.trim(), author: draft.author.trim(), total, status: draft.status }
  if (!draft.id) return [...books, { ...book, id: newId(), page: 0, doneDay: null }]
  return books.map((item) => (item.id === draft.id ? { ...item, ...book, page: Math.min(item.page, total) } : item))
}

// ينتقل إلى الصفحة ويضيف الفرق إلى قراءة اليوم. والرجوع لتصحيح رقم خاطئ ينقصه
export function readTo(data, id, page, today) {
  const book = data.books.find((item) => item.id === id)
  const next = Math.min(book.total, Math.max(0, page))
  return {
    books: data.books.map((item) =>
      item.id === id ? { ...item, page: next, status: 'reading', doneDay: next === item.total ? (item.doneDay ?? today) : null } : item,
    ),
    log: { ...data.log, [today]: Math.max(0, (data.log[today] ?? 0) + next - book.page) },
  }
}

export const reading = (books) => books.filter((book) => !book.doneDay && book.status === 'reading')
export const later = (books) => books.filter((book) => !book.doneDay && book.status === 'later')
export const finished = (books) => books.filter((book) => book.doneDay).sort((a, b) => b.doneDay.localeCompare(a.doneDay))

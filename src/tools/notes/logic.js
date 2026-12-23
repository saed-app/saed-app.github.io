import { toDay } from '../../core/dates.js'

export const DATA = {
  key: 'tool:notes',
  defaults: { notes: [], categories: ['شخصي', 'عمل', 'أفكار'], sort: 'updated' },
}

export const SORTS = [
  { value: 'updated', label: 'آخر تعديل' },
  { value: 'created', label: 'الأحدث' },
  { value: 'title', label: 'الاسم' },
]

export const isWritten = (note) => Boolean(note.text.trim())

export const forProject = ({ notes }, id) => ({
  rows: notes.filter((note) => note.project === id && isWritten(note)).sort((a, b) => b.updatedAt - a.updatedAt).map((note) => ({ id: note.id, title: splitNote(note.text).title, day: toDay(new Date(note.updatedAt)) })),
})

// السطر الأول عنوان الملاحظة
export function splitNote(text) {
  const [title, ...rest] = text.trim().split('\n')
  return { title, body: rest.join('\n').trim() }
}

export function visibleNotes(notes, { category, query = '', sort = 'updated' }) {
  const words = query.trim().toLowerCase()
  const order = {
    updated: (a, b) => b.updatedAt - a.updatedAt,
    created: (a, b) => b.createdAt - a.createdAt,
    title: (a, b) => a.text.trim().localeCompare(b.text.trim(), 'ar'),
  }[sort]
  return notes
    .filter((note) => isWritten(note) && (!category || note.category === category) && note.text.toLowerCase().includes(words))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || order(a, b))
}

export function noteStats(notes, categories, days) {
  const written = notes.filter(isWritten)
  const count = (category) => written.filter((note) => note.category === category).length
  const plain = written.filter((note) => !categories.includes(note.category)).length
  return {
    total: written.length,
    byCategory: [...categories.map((label) => ({ label, value: count(label) })), { label: 'بلا تصنيف', value: plain }].filter((item) => item.value > 0),
    byDay: days.map((day) => ({ day, value: written.filter((note) => toDay(new Date(note.createdAt)) === day).length })),
  }
}

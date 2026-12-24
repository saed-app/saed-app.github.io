import { useEffect, useState } from 'react'
import { num } from './numerals.js'
import { useSettings } from './settings.jsx'

// اليوم يُحفظ نصاً مثل 2026-12-22 حسب توقيت الجهاز، والوقت مثل 09:30.
const pad = (number) => String(number).padStart(2, '0')

export const toDay = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// منتصف النهار حتى لا يغيّر التوقيت الصيفي اليوم
export function fromDay(day) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date, 12)
}

export function atTime(day, time = '00:00') {
  const [year, month, date] = day.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  return new Date(year, month - 1, date, hour, minute).getTime()
}

export function addDays(day, count) {
  const date = fromDay(day)
  date.setDate(date.getDate() + count)
  return toDay(date)
}

// 31 يناير + شهر = آخر يوم في فبراير
export function addMonths(day, count) {
  const [year, month, date] = day.split('-').map(Number)
  const last = new Date(year, month - 1 + count + 1, 0, 12)
  last.setDate(Math.min(date, last.getDate()))
  return toDay(last)
}

export const daysBetween = (from, to) => Math.round((fromDay(to) - fromDay(from)) / 86400000)

const STEP = {
  daily: (day, count) => addDays(day, count),
  weekly: (day, count) => addDays(day, count * 7),
  monthly: (day, count) => addMonths(day, count),
  yearly: (day, count) => addMonths(day, count * 12),
}

// أول موعد بعد «after» في سلسلة تبدأ من base، محسوباً من البداية حتى لا ينزاح يوم 31 مع الأشهر القصيرة
export function nextRepeat(base, repeat, after) {
  const step = STEP[repeat]
  let count = 1
  if (repeat === 'daily' || repeat === 'weekly') {
    const size = repeat === 'daily' ? 1 : 7
    count = Math.max(1, Math.floor(daysBetween(base, after) / size))
  }
  while (step(base, count) <= after) count += 1
  return step(base, count)
}

export const WEEK_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

export const weekdayOf = (day) => fromDay(day).getDay()

export function startOfWeek(day, weekStart = 'sunday') {
  const shift = (weekdayOf(day) - Math.max(0, WEEK_DAYS.indexOf(weekStart)) + 7) % 7
  return addDays(day, -shift)
}

export function daysFrom(start, count) {
  return Array.from({ length: count }, (_, index) => addDays(start, index))
}

export const weekOf = (day, weekStart) => daysFrom(startOfWeek(day, weekStart), 7)
export const lastDays = (day, count) => daysFrom(addDays(day, 1 - count), count)
export const monthKey = (day) => day.slice(0, 7)
export const firstOfMonth = (day) => `${monthKey(day)}-01`

export function monthDays(day) {
  const first = firstOfMonth(day)
  return daysFrom(first, daysBetween(first, addMonths(first, 1)))
}

// شبكة الشهر: أيامه مع فراغات البداية حسب أول يوم في الأسبوع
export function monthGrid(day, weekStart) {
  const days = monthDays(day)
  return [...Array(daysBetween(startOfWeek(days[0], weekStart), days[0])).fill(null), ...days]
}

const hijri = (options) => new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', options)
const gregorian = (options) => new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', options)
const SHORT = { day: 'numeric', month: 'long' }
const LONG = { day: 'numeric', month: 'long', year: 'numeric' }
const FORMATS = {
  hijri: { short: hijri(SHORT), long: hijri(LONG) },
  gregorian: { short: gregorian(SHORT), long: gregorian(LONG) },
}
const WEEKDAY = new Intl.DateTimeFormat('ar', { weekday: 'long' })
const MONTH = gregorian({ month: 'long', year: 'numeric' })
const MONTH_NAME = gregorian({ month: 'long' })
const TIME = new Intl.DateTimeFormat('ar-u-nu-latn', { hour: 'numeric', minute: '2-digit' })

export const formatWeekday = (day) => WEEKDAY.format(fromDay(day))
export const formatMonth = (day) => num(MONTH.format(fromDay(day)))
export const formatMonthName = (day) => MONTH_NAME.format(fromDay(day))
export const formatTime = (time) => num(TIME.format(atTime('2026-01-01', time)))
export const weekdayName = (index) => WEEKDAY.format(new Date(2026, 0, 4 + index, 12))
// «الأحد» تصبح «أحد» في الأعمدة الضيقة
export const shortWeekday = (index) => weekdayName(index).replace(/^ال/, '')

const NARROW = new Intl.DateTimeFormat('ar', { weekday: 'narrow' })
// حرف واحد لليوم في الجداول الضيقة: ح ن ث ر خ ج س
export const weekdayLetter = (index) => NARROW.format(new Date(2026, 0, 4 + index, 12))

export function formatDay(day, today = toDay(), type = 'hijri') {
  const format = FORMATS[type] ?? FORMATS.hijri
  return num((Math.abs(daysBetween(today, day)) > 300 ? format.long : format.short).format(fromDay(day)))
}

// التاريخ كاملاً بسنته، مثل تاريخ اليوم في الرئيسية
export const formatFullDay = (day, type = 'hijri') => num((FORMATS[type] ?? FORMATS.hijri).long.format(fromDay(day)))

export function relativeDay(day, today = toDay(), type = 'hijri') {
  const distance = daysBetween(today, day)
  if (distance === 0) return 'اليوم'
  if (distance === 1) return 'غداً'
  if (distance === 2) return 'بعد غد'
  if (distance === -1) return 'أمس'
  if (distance > 2 && distance < 7) return formatWeekday(day)
  return formatDay(day, today, type)
}

// اليوم الحالي، ويتغير وحده بعد منتصف الليل وعند الرجوع إلى التطبيق
export function useToday() {
  const [today, setToday] = useState(() => toDay())
  useEffect(() => {
    const refresh = () => setToday(toDay())
    const timer = setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}

// التواريخ حسب إعدادات المستخدم: هجري أو ميلادي، وبداية الأسبوع
export function useDates() {
  const { homeDate, weekStart } = useSettings()
  const today = useToday()
  return {
    today,
    weekStart,
    formatDay: (day) => formatDay(day, today, homeDate),
    relativeDay: (day) => relativeDay(day, today, homeDate),
  }
}

// وقت المؤقتات: 25:00، وبعد الساعة 1:05:00
export function clock(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  const two = (number) => String(number).padStart(2, '0')
  const hours = Math.floor(seconds / 3600)
  const rest = `${two(Math.floor((seconds % 3600) / 60))}:${two(seconds % 60)}`
  return num(hours ? `${hours}:${rest}` : rest)
}

// دقائق جلسات يوم واحد: [{ at, minutes }]
export const minutesOn = (sessions, day) =>
  sessions.filter((session) => toDay(new Date(session.at)) === day).reduce((sum, session) => sum + session.minutes, 0)

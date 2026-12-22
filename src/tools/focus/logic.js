import { toDay } from '../../core/dates.js'
import { newId } from '../../core/toolData.js'

export const DATA = {
  key: 'tool:focus',
  // timer: endsAt للعداد الجاري، و left للمتوقف مؤقتاً، وكلاهما null قبل البدء. الوقت محفوظ فيستمر لو أُعيد التحميل
  defaults: {
    work: 25,
    short: 5,
    long: 15,
    rounds: 4,
    sessions: [],
    timer: { mode: 'work', endsAt: null, left: null, length: null, round: 1 },
    finished: null,
  },
}

export const MODES = { work: 'تركيز', short: 'راحة', long: 'راحة طويلة' }

export const lengthOf = (data, mode = data.timer.mode) => data[mode] * 60000

export function remaining(data, now) {
  const { endsAt, left } = data.timer
  if (endsAt) return Math.max(0, endsAt - now)
  return left ?? lengthOf(data)
}

export function start(data, now) {
  const { timer } = data
  const length = timer.left === null ? lengthOf(data) : timer.length
  return { timer: { ...timer, length, endsAt: now + (timer.left ?? length), left: null }, finished: null }
}

export const pause = (data, now) => ({ timer: { ...data.timer, left: remaining(data, now), endsAt: null } })

export const setMode = (data, mode) => ({ timer: { ...data.timer, mode, endsAt: null, left: null, length: null } })

export function nextMode({ timer, rounds }) {
  if (timer.mode !== 'work') return { mode: 'work', round: timer.mode === 'long' ? 1 : timer.round + 1 }
  return { mode: timer.round >= rounds ? 'long' : 'short', round: timer.round }
}

// إذا انتهى الوقت: تُحفظ الجلسة ويجهز ما بعدها دون أن يبدأ وحده
export function finishIfDue(data, now) {
  const { timer } = data
  if (!timer.endsAt || timer.endsAt > now) return null
  const session = { id: newId(), at: timer.endsAt, minutes: Math.round(timer.length / 60000) }
  return {
    sessions: timer.mode === 'work' ? [...data.sessions, session] : data.sessions,
    timer: { ...timer, ...nextMode(data), endsAt: null, left: null, length: null },
    finished: { mode: timer.mode, at: timer.endsAt },
  }
}

export const tick = (store, now) => {
  if (store.value.timer.endsAt && store.value.timer.endsAt <= now) store.update((data) => finishIfDue(data, now))
}

export function alerts({ finished }) {
  if (!finished) return []
  const work = finished.mode === 'work'
  return [{ id: `focus:${finished.at}`, at: finished.at, title: work ? 'انتهت الجلسة' : 'انتهت الراحة', text: work ? 'أحسنت، خذ راحة قصيرة.' : 'جاهز لجلسة جديدة؟' }]
}

export const minutesOn = (sessions, day) =>
  sessions.filter((session) => toDay(new Date(session.at)) === day).reduce((sum, session) => sum + session.minutes, 0)

export function clock(ms) {
  const seconds = Math.ceil(ms / 1000)
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

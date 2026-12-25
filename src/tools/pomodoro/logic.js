import { newId } from '../../core/toolData.js'

export const DATA = {
  key: 'tool:pomodoro',
  // timer: endsAt للعداد الجاري، و left للمتوقف مؤقتاً، وكلاهما null قبل البدء. الوقت محفوظ فيستمر لو أُعيد التحميل
  defaults: {
    work: 25,
    short: 5,
    long: 15,
    rounds: 4,
    auto: false,
    sessions: [],
    project: null,
    timer: { mode: 'work', endsAt: null, left: null, length: null, round: 1 },
    finished: null,
  },
}

// مشروع الجلسة هو المختار عند انتهائها
export const forProject = ({ sessions }, id) => ({ minutes: sessions.filter((session) => session.project === id).reduce((sum, session) => sum + session.minutes, 0) })

export const MODES = { work: 'عمل', short: 'راحة', long: 'راحة طويلة' }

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

// إذا انتهى الوقت: تُحفظ الجلسة ويجهز ما بعدها، ويبدأ وحده إن اختار المستخدم ذلك
export function finishIfDue(data, now) {
  const { timer } = data
  if (!timer.endsAt || timer.endsAt > now) return null
  const session = { id: newId(), at: timer.endsAt, minutes: Math.round(timer.length / 60000), ...(data.project ? { project: data.project } : {}) }
  const next = { ...timer, ...nextMode(data), endsAt: null, left: null, length: null }
  // البدء التلقائي لا يعمل إذا فُتح التطبيق بعد انتهاء الوقت بمدة، ولا بعد آخر دورة
  if (data.auto && timer.mode !== 'long' && now - timer.endsAt < 60000) {
    next.length = lengthOf(data, next.mode)
    next.endsAt = now + next.length
  }
  return {
    sessions: timer.mode === 'work' ? [...data.sessions, session] : data.sessions,
    timer: next,
    finished: { mode: timer.mode, at: timer.endsAt },
  }
}

export const tick = (store, now) => {
  if (store.value.timer.endsAt && store.value.timer.endsAt <= now) store.update((data) => finishIfDue(data, now))
}

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ timer }) => (timer.endsAt ? [timer.endsAt] : [])

export function alerts({ finished }) {
  if (!finished) return []
  const work = finished.mode === 'work'
  return [{ id: `pomodoro:${finished.at}`, at: finished.at, title: work ? 'انتهت الجلسة' : 'انتهت الراحة', text: work ? 'أحسنت، خذ راحة قصيرة.' : 'جاهز لجلسة جديدة؟' }]
}

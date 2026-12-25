import { newId } from '../../core/toolData.js'

export const DATA = {
  key: 'tool:focus',
  // length بالدقائق، و null وقت مفتوح.
  // run: الجلسة الحالية { startedAt, before, length }، و startedAt فارغ وهي متوقفة مؤقتاً. الوقت محفوظ فيستمر لو أُعيد التحميل
  defaults: { length: 45, run: null, sessions: [], project: null, sound: null, volume: 60, ended: null },
}

// مشروع الجلسة هو المختار عند انتهائها
export const forProject = ({ sessions }, id) => ({ minutes: sessions.filter((session) => session.project === id).reduce((sum, session) => sum + session.minutes, 0) })

export const elapsed = (run, now) => (run ? run.before + (run.startedAt ? Math.max(0, now - run.startedAt) : 0) : 0)

export function play({ run, length }, now) {
  if (run?.startedAt) return null
  return { run: run ? { ...run, startedAt: now } : { startedAt: now, before: 0, length: length && length * 60000 }, ended: null }
}

export const pause = ({ run }, now) => ({ run: { ...run, before: elapsed(run, now), startedAt: null } })

// يوقف الجلسة ويحفظ ما مضى منها، وأقل من دقيقة لا يُحسب
export function stop({ run, sessions, project }, now) {
  const minutes = Math.round(elapsed(run, now) / 60000)
  return { run: null, sessions: minutes >= 1 ? [...sessions, { id: newId(), at: now, minutes, ...(project ? { project } : {}) }] : sessions }
}

export function finishIfDue(data, now) {
  const { run } = data
  if (!run?.startedAt || !run.length || elapsed(run, now) < run.length) return null
  const at = run.startedAt + run.length - run.before
  return { ...stop(data, at), ended: at }
}

export const tick = (store, now) => {
  if (finishIfDue(store.value, now)) store.update((data) => finishIfDue(data, now))
}

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ run }) => (run?.startedAt && run.length ? [run.startedAt + run.length - run.before] : [])

export const alerts = ({ ended }) => (ended ? [{ id: `focus:${ended}`, at: ended, title: 'انتهى وقت التركيز', text: 'أحسنت. أكمل إن أردت، أو توقف هنا.' }] : [])

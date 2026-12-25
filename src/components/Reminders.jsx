import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { notifier } from '../core/notifier.js'
import { isPhoneApp } from '../core/phone.js'
import { profileData, profilesOf, profileStore, selectProfile, useSavedProfiles } from '../core/profiles.js'
import { useSettings } from '../core/settings.jsx'
import { toolStore, useInterval } from '../core/toolData.js'
import { countOf, WORDS } from '../core/words.js'
import ToolTile from './ToolTile.jsx'
import { Button } from './ui.jsx'

const SNOOZE_MS = 10 * 60 * 1000
const KEEP_MS = 40 * 24 * 60 * 60 * 1000
// تذكير أقدم من شهر لم يعد مفيداً، وهو أقصر من مدة حفظ ما أُغلق حتى لا يعود
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
const NOTHING = { seen: {}, snoozed: {} }

export const alertStore = () => toolStore('alerts', NOTHING)

// تذكيرات كل الأوضاع تصل، لا المفتوح وحده
export const alerting = (tools) =>
  tools.flatMap((tool) => {
    if (!tool.alerts) return []
    const profiles = profilesOf(profileStore().value, tool.id)
    return (tool.shared ? profiles.slice(0, 1) : profiles).map((profile) => ({ tool, profiles, profile: profile.id, store: profileData(tool, profile.id) }))
  })

// رقم التذكير يحمل وضعه، ونصه يبدأ باسم الوضع إذا كان للأداة أكثر من وضع
export function inProfile(found, tool, profile, profiles) {
  const alert = { profile, ...found, tool }
  if (profile) alert.id = `${profile}:${found.id}`
  if (profiles.length > 1) alert.text = `${(profiles.find((item) => item.id === alert.profile) ?? profiles[0]).name}: ${found.text}`
  return alert
}

// يجمع ما حان وقته من كل الأدوات المضافة. الأداة تعرّف alerts(data, now, store) وتعيد [{ id, at, title, text, kind }]
export function collectDue(tools, now) {
  const state = alertStore()
  if (!state.ready || !profileStore().ready) return []
  const due = []
  for (const { tool, profiles, profile, store } of alerting(tools)) {
    if (!store.ready) continue
    tool.tick?.(store, now)
    for (const found of tool.alerts(store.value, now, store)) {
      const alert = inProfile(found, tool, profile, profiles)
      if (alert.at < now - MAX_AGE_MS) continue
      if (state.value.seen[alert.id] || (state.value.snoozed[alert.id] ?? alert.at) > now) continue
      due.push(alert)
    }
  }
  return due.sort((a, b) => a.at - b.at)
}

export function dismiss(alerts) {
  const now = Date.now()
  alertStore().update(({ seen, snoozed }) => {
    const fresh = Object.fromEntries(Object.entries(seen).filter(([, time]) => now - time < KEEP_MS))
    const later = { ...snoozed }
    for (const alert of alerts) {
      fresh[alert.id] = now
      delete later[alert.id]
    }
    return { seen: fresh, snoozed: later }
  })
}

// في تطبيق الجوال والمستخدم خارجه يكفي إشعار الجوال وصوته، فلا يتكرر الصوت
const phoneRings = () => isPhoneApp() && document.hidden

const snooze = (alert) =>
  alertStore().update(({ snoozed }) => ({ snoozed: { ...snoozed, [alert.id]: Date.now() + SNOOZE_MS } }))

// التذكيرات تعمل والتطبيق مفتوح. وما فات وهو مغلق يظهر عند فتحه.
// وفي تطبيق الجوال تصل وهو مغلق أيضاً من PhoneAlerts.jsx
export default function Reminders() {
  const { enabledTools } = useEnabledTools()
  const { sounds, notifications } = useSettings()
  const navigate = useNavigate()
  const [savedProfiles] = useSavedProfiles()
  const [due, setDue] = useState([])
  const known = useRef(new Set())

  const check = useCallback(() => {
    const next = collectDue(enabledTools, Date.now())
    setDue((current) =>
      current.length === next.length && current.every((alert, index) => alert.id === next[index].id && alert.title === next[index].title)
        ? current
        : next,
    )
  }, [enabledTools])

  useInterval(check, 5000)

  useEffect(() => {
    const stores = [alertStore(), profileStore(), ...alerting(enabledTools).map(({ store }) => store)]
    const stops = stores.map((store) => store.subscribe(check))
    document.addEventListener('visibilitychange', check)
    check()
    return () => {
      stops.forEach((stop) => stop())
      document.removeEventListener('visibilitychange', check)
    }
  }, [check, enabledTools, savedProfiles])

  const alarm = due.find((alert) => alert.kind === 'alarm')
  const alarmId = alarm?.id
  const alarmSound = alarm?.sound

  // صوت وإشعار لكل تذكير جديد مرة واحدة
  useEffect(() => {
    const fresh = due.filter((alert) => !known.current.has(alert.id))
    known.current = new Set(due.map((alert) => alert.id))
    if (fresh.length === 0) return
    if (sounds && !phoneRings() && fresh.some((alert) => alert.kind !== 'alarm')) notifier.playSound('drops')
    if (notifications && document.hidden) fresh.forEach((alert) => notifier.notify(alert.title, alert.text))
  }, [due, sounds, notifications])

  useEffect(() => {
    if (!alarmId || !sounds || phoneRings()) return undefined
    notifier.startAlarm(alarmSound)
    return () => notifier.stopAlarm()
  }, [alarmId, alarmSound, sounds])

  if (due.length === 0) return null

  if (alarm) {
    return createPortal(
      <div className="alarm" role="alertdialog" aria-modal="true" aria-labelledby="alarm-title" data-scene={alarm.scene}>
        <svg className="alarm-scene" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="50" cy="46" r="15" fill="var(--scene-sun)" />
          <path d="M-60 62C-20 46 10 66 50 56S120 48 160 64V101H-60Z" fill="var(--scene-far)" />
          <path d="M-60 76C-10 64 24 86 60 74S130 70 160 80V101H-60Z" fill="var(--scene-near)" />
        </svg>
        <div className="alarm-card">
          <ToolTile tool={alarm.tool} />
          <h2 id="alarm-title">{alarm.title}</h2>
          <p>{alarm.text}</p>
          <Button
            autoFocus
            onClick={() => {
              alarm.onDone?.()
              dismiss([alarm])
            }}
          >
            {alarm.doneLabel ?? 'حسناً'}
          </Button>
          <Button kind="ghost" onClick={() => snooze(alarm)}>
            ذكّرني بعد 10 دقائق
          </Button>
          <button type="button" className="text-button pressable" onClick={() => dismiss([alarm])}>
            إيقاف
          </button>
        </div>
      </div>,
      document.body,
    )
  }

  const single = due.length === 1 ? due[0] : null
  return createPortal(
    <div className="reminder" role="alert">
      {single ? (
        <div className="reminder-row">
          <ToolTile tool={single.tool} size="small" />
          <div className="grow">
            <strong>{single.title}</strong>
            <span>{single.text}</span>
          </div>
        </div>
      ) : (
        <>
          <h2>{countOf(due.length, WORDS.reminder)}</h2>
          <ul>
            {due.slice(0, 4).map((alert) => (
              <li className="reminder-row" key={alert.id}>
                <ToolTile tool={alert.tool} size="small" />
                <div className="grow">
                  <strong>{alert.title}</strong>
                  <span>{alert.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="reminder-actions">
        <Button onClick={() => dismiss(due)}>حسناً</Button>
        {single && (
          <>
            <Button kind="ghost" onClick={() => snooze(single)}>
              بعد 10 دقائق
            </Button>
            <Button
              kind="ghost"
              onClick={() => {
                dismiss([single])
                selectProfile(single.tool.id, single.profile)
                navigate(`/tool/${single.tool.id}`)
              }}
            >
              افتح
            </Button>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

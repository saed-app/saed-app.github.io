import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDays, toDay } from '../core/dates.js'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { isPhoneApp, phone } from '../core/phone.js'
import { profileStore, selectProfile, useSavedProfiles } from '../core/profiles.js'
import { useSettings } from '../core/settings.jsx'
import { alerting, alertStore, dismiss, inProfile } from './Reminders.jsx'
import { Button, Sheet } from './ui.jsx'

// iPhone يحفظ 64 إشعاراً قادماً لكل تطبيق، فنجدول الأقرب ونترك هامشاً
const MAX_ALERTS = 60
// المتكرر يُجدول لشهر قادم، ويتجدد كلما فُتح التطبيق
const DAYS_AHEAD = 30
const WAIT_MS = 300

// نسخة من مخزن الأداة نجرّب عليها وقتاً قادماً دون أن يُحفظ شيء، مثل انتهاء جلسة التركيز
function copyOf(store) {
  const copy = { value: store.value, ready: true }
  copy.update = (change) => {
    const patch = typeof change === 'function' ? change(copy.value) : change
    if (patch) copy.value = { ...copy.value, ...patch }
  }
  return copy
}

// أقرب التذكيرات القادمة من كل الأدوات المضافة. كل أداة تعطي أوقاتها (alertTimes)،
// ثم نسألها عن تذكيراتها (alerts) كأننا في ذلك الوقت، فيصل في الجوال النص نفسه الذي يظهر داخل التطبيق
export function collectComing(tools, now) {
  const state = alertStore()
  if (!state.ready || !profileStore().ready) return null
  const { seen, snoozed } = state.value
  const today = toDay(new Date(now))
  const days = Array.from({ length: DAYS_AHEAD + 1 }, (_, index) => addDays(today, index))
  const coming = new Map()
  for (const { tool, profiles, profile, store } of alerting(tools)) {
    if (!store.ready) return null
    const times = [...new Set([...tool.alertTimes(store.value, days), ...Object.values(snoozed)])]
      .filter((time) => time > now + 1000)
      .sort((a, b) => a - b)
    let found = 0
    for (const time of times) {
      if (found >= MAX_ALERTS) break
      const then = copyOf(store)
      tool.tick?.(then, time)
      for (const item of tool.alerts(then.value, time, then)) {
        const alert = inProfile(item, tool, profile, profiles)
        if (seen[alert.id] || (snoozed[alert.id] ?? alert.at) !== time) continue
        coming.set(alert.id, { id: alert.id, at: time, title: alert.title, text: alert.text, extra: { id: alert.id, tool: tool.id, profile: alert.profile } })
        found += 1
      }
    }
  }
  return [...coming.values()].sort((a, b) => a.at - b.at).slice(0, MAX_ALERTS)
}

function PhoneScheduler() {
  const { enabledTools } = useEnabledTools()
  const { sounds, notifications, numerals, homeDate, exactAsked, updateSettings } = useSettings()
  const [askExact, setAskExact] = useState(false)
  const [savedProfiles] = useSavedProfiles()
  const navigate = useNavigate()
  const last = useRef(null)
  const queue = useRef(Promise.resolve())

  const plan = useCallback(() => {
    const list = notifications ? collectComing(enabledTools, Date.now()) : []
    if (!list) return
    const mark = JSON.stringify([list, sounds])
    if (mark === last.current) return
    last.current = mark
    // واحدة بعد الأخرى، حتى لا تلغي جدولة قديمة ما وضعته الأحدث
    queue.current = queue.current
      .then(async () => {
        // نطلب الإذن عند أول تذكير، فيفهم المستخدم سبب الطلب
        if (list.length) {
          let permission = await phone.permission()
          if (permission === 'default') permission = await phone.requestPermission()
          if (permission !== 'granted') return
          // نشرح سبب إذن الوقت الدقيق مرة واحدة، ثم يبقى في صفحة الصوت والإشعارات
          if (!exactAsked && (await phone.exactTiming()) !== 'granted') setAskExact(true)
        }
        await phone.schedule(list, { sound: sounds })
      })
      .catch((error) => {
        last.current = null
        console.warn('تعذرت جدولة التذكيرات', error)
      })
  }, [enabledTools, notifications, sounds, numerals, homeDate, exactAsked])

  useEffect(() => {
    let timer
    const soon = () => {
      clearTimeout(timer)
      timer = setTimeout(plan, WAIT_MS)
    }
    // عند الخروج نجدول فوراً قبل أن يوقف الجوال التطبيق، وعند الرجوع نجدد القائمة
    const onVisible = () => {
      clearTimeout(timer)
      if (!document.hidden) {
        last.current = null
        phone.clearDelivered().catch(() => {})
      }
      plan()
    }
    const stores = [alertStore(), profileStore(), ...alerting(enabledTools).map(({ store }) => store)]
    const stops = stores.map((store) => store.subscribe(soon))
    document.addEventListener('visibilitychange', onVisible)
    soon()
    return () => {
      clearTimeout(timer)
      stops.forEach((stop) => stop())
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [plan, enabledTools, savedProfiles])

  useEffect(() => {
    phone.clearDelivered().catch(() => {})
  }, [])

  useEffect(
    () =>
      phone.onArrive(() => {
        if (!document.hidden) phone.clearDelivered().catch(() => {})
      }),
    [],
  )

  // الضغط على الإشعار مثل «افتح» في التذكير داخل التطبيق
  useEffect(
    () =>
      phone.onOpen(({ id, tool, profile }) => {
        dismiss([{ id }])
        selectProfile(tool, profile ?? null)
        navigate(`/tool/${tool}`)
      }),
    [navigate],
  )

  if (!askExact) return null
  const close = () => {
    setAskExact(false)
    updateSettings({ exactAsked: true })
  }
  return (
    <Sheet title="تذكيرات في وقتها بالضبط" onClose={close}>
      <div className="form-body">
        <p>قد يؤخر جوالك التذكيرات ليوفر البطارية. افتح الإعدادات واسمح لساعد بالمنبهات والتذكيرات.</p>
      </div>
      <footer className="form-actions">
        <Button
          onClick={() => {
            close()
            phone.requestExactTiming().catch(() => {})
          }}
        >
          افتح الإعدادات
        </Button>
        <Button kind="ghost" onClick={close}>
          ليس الآن
        </Button>
      </footer>
    </Sheet>
  )
}

// في تطبيق الجوال فقط: يعطي الجوال التذكيرات القادمة ليطلقها في وقتها والتطبيق مغلق
export default function PhoneAlerts() {
  return isPhoneApp() ? <PhoneScheduler /> : null
}

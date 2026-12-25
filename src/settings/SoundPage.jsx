import { useEffect, useState } from 'react'
import Toggle from '../components/Toggle.jsx'
import { notifier } from '../core/notifier.js'
import { isPhoneApp } from '../core/phone.js'
import { useSettings } from '../core/settings.jsx'

export default function SoundPage() {
  const { sounds, notifications, updateSettings } = useSettings()
  const [permission, setPermission] = useState(() => (isPhoneApp() ? 'default' : notifier.permission()))

  // قد يغيّر المستخدم الإذن من إعدادات جواله ثم يرجع
  useEffect(() => {
    if (!isPhoneApp()) return undefined
    const read = () => notifier.currentPermission().then(setPermission, () => {})
    read()
    document.addEventListener('visibilitychange', read)
    return () => document.removeEventListener('visibilitychange', read)
  }, [])

  async function changeNotifications(on) {
    updateSettings({ notifications: on })
    // المتصفح يسأل المستخدم عن الإذن عند أول تشغيل فقط
    if (on) setPermission(await notifier.requestPermission())
  }

  return (
    <div className="settings-stack">
      <section>
        <div className="settings-group">
          <div className="settings-row">
            <span className="settings-row-label">الصوت</span>
            <Toggle label="الصوت" checked={sounds} onChange={(on) => updateSettings({ sounds: on })} />
          </div>
          <div className="settings-row">
            <span className="settings-row-label">الإشعارات</span>
            <Toggle
              label="الإشعارات"
              checked={notifications}
              onChange={changeNotifications}
            />
          </div>
        </div>
        <p className="settings-hint">
          {isPhoneApp() ? 'التذكيرات تصلك وساعد مغلق.' : 'التذكيرات تعمل وساعد مفتوح. وما فاتك وهو مغلق تجده عند فتحه.'}
        </p>
        {notifications && (permission === 'denied' || permission === 'unsupported') && (
          <p className="settings-hint" role="alert">
            {isPhoneApp() ? 'جوالك لا يسمح بإشعارات ساعد. فعّلها من إعدادات الجوال.' : 'متصفحك لا يسمح بإشعارات ساعد. فعّلها له من إعدادات المتصفح.'}
          </p>
        )}
      </section>
    </div>
  )
}

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { storage } from '../data/storage.js'
import { setNumerals } from './numerals.js'
import { isPhoneApp, phone } from './phone.js'

const STORAGE_KEY = 'settings'
const SettingsContext = createContext(null)

const DEFAULTS = {
  name: '',
  fontSize: 'medium',
  weekStart: 'sunday',
  sounds: true,
  notifications: false,
  tourSeen: false,
  homeDate: 'hijri',
  numerals: 'latin',
  theme: 'light',
}

const FONT_SIZES = ['small', 'medium', 'large']

export async function loadSettings() {
  const saved = await storage.get(STORAGE_KEY, {})
  // في تطبيق الجوال الإشعارات مفتوحة من البداية، والجوال يسأل عن الإذن عند أول تذكير
  const settings = { ...DEFAULTS, notifications: isPhoneApp(), ...saved }
  // حذفنا مقاس «كبير جداً»، فمن اختاره سابقاً ينتقل إلى «كبير»
  if (!FONT_SIZES.includes(settings.fontSize)) settings.fontSize = 'large'
  return settings
}

export function applyFontSize(fontSize) {
  document.documentElement.dataset.fontSize = fontSize
}

export function applyTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  // شريط المتصفح في الجوال يكمل كتلة العنوان
  const background = getComputedStyle(root).getPropertyValue('--head').trim()
  if (background) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
  if (isPhoneApp()) phone.matchStatusBar(theme).catch(() => {})
}

// الإعدادات العامة للتطبيق كله. أما إعدادات كل أداة فتبقى في صفحتها
export function SettingsProvider({ initialSettings, children }) {
  const [settings, setSettings] = useState(initialSettings)
  // قبل رسم أي صفحة، حتى تظهر كل الأرقام بالشكل المختار
  setNumerals(settings.numerals)
  // آخر قيمة دائماً، حتى لا يضيع تعديل إذا جاء تعديلان في اللحظة نفسها
  const latest = useRef(initialSettings)

  const updateSettings = useCallback(
    (patch) => {
      const next = { ...latest.current, ...patch }
      latest.current = next
      setSettings(next)
      if (patch.fontSize) applyFontSize(patch.fontSize)
      if (patch.theme) applyTheme(patch.theme)
      storage.set(STORAGE_KEY, next).catch((error) => {
        console.warn('تعذر حفظ الإعدادات', error)
      })
    },
    [],
  )

  const value = useMemo(() => ({ ...settings, updateSettings }), [settings, updateSettings])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  return useContext(SettingsContext)
}

import { isPhoneApp, phone } from './phone.js'

// واجهة الصوت والإشعارات والمنبه والتطبيق مفتوح.
// أما التذكيرات التي تصل وهو مغلق ففي تطبيق الجوال فقط، من components/PhoneAlerts.jsx و core/phone.js.
// الأصوات مولّدة بالكود، فلا ملفات صوت ولا حقوق لأحد.

// كل نغمة: [التردد، وقت البداية بالثواني، المدة]
const TUNES = {
  bell: { label: 'جرس', wave: 'sine', length: 2.2, notes: [[880, 0, 1.2], [1318, 0.02, 0.9], [880, 0.7, 1.2], [1318, 0.72, 0.9]] },
  drops: { label: 'قطرات', wave: 'sine', length: 2, notes: [[1046, 0, 0.25], [1318, 0.22, 0.25], [1568, 0.44, 0.35], [1318, 0.9, 0.25], [1046, 1.12, 0.4]] },
  morning: { label: 'صباح', wave: 'triangle', length: 3, notes: [[523, 0, 0.6], [659, 0.4, 0.6], [784, 0.8, 0.6], [1046, 1.2, 1.1], [784, 1.8, 0.9]] },
}

export const SOUND_OPTIONS = Object.entries(TUNES).map(([value, tune]) => ({ value, label: tune.label }))

let context = null
let alarm = null

export function getContext() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContext) return null
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume().catch(() => {})
  return context
}

// المتصفح لا يسمح بالصوت قبل أول لمسة، فنجهّزه عندها
window.addEventListener('pointerdown', () => getContext(), { once: true, passive: true })

function playTune(name) {
  const audio = getContext()
  if (!audio) return
  const tune = TUNES[name] ?? TUNES.bell
  for (const [frequency, start, duration] of tune.notes) {
    const from = audio.currentTime + start
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.type = tune.wave
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.0001, from)
    volume.gain.exponentialRampToValueAtTime(0.22, from + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, from + duration)
    tone.connect(volume).connect(audio.destination)
    tone.start(from)
    tone.stop(from + duration + 0.05)
  }
}

export const notifier = {
  playSound: playTune,

  // يكرر النغمة دقيقة على الأكثر
  startAlarm(name) {
    notifier.stopAlarm()
    playTune(name)
    const repeat = setInterval(() => playTune(name), (TUNES[name] ?? TUNES.bell).length * 1000)
    const limit = setTimeout(() => notifier.stopAlarm(), 60000)
    alarm = { repeat, limit }
  },

  stopAlarm() {
    if (!alarm) return
    clearInterval(alarm.repeat)
    clearTimeout(alarm.limit)
    alarm = null
  },

  // granted أو denied أو default أو unsupported
  permission: () => ('Notification' in window ? Notification.permission : 'unsupported'),

  // الإذن الحالي، ومن الجوال نفسه داخل تطبيق الجوال
  currentPermission: async () => (isPhoneApp() ? phone.permission() : notifier.permission()),

  async requestPermission() {
    if (isPhoneApp()) return phone.requestPermission()
    if (!('Notification' in window)) return 'unsupported'
    return Notification.permission === 'default' ? Notification.requestPermission() : Notification.permission
  },

  async notify(title, body) {
    if (notifier.permission() !== 'granted') return
    const options = { body, lang: 'ar', dir: 'rtl', icon: './icons/pwa-192.png', tag: title }
    try {
      const registration = await navigator.serviceWorker?.getRegistration()
      if (registration) await registration.showNotification(title, options)
      else new Notification(title, options)
    } catch (error) {
      console.warn('تعذر عرض الإشعار', error)
    }
  },
}

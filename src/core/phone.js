// كل ما يخص تطبيق الجوال (Capacitor): إشعارات يجدولها الجوال نفسه فتصل والتطبيق مغلق، ولون شريط الجوال العلوي.
// نسخة الرابط لا تحمّل شيئاً من إضافات الجوال، فكل استيراد لها يكون عند الحاجة وداخل الجوال فقط.
// الدوال تعيد الوحدة كاملة لا الإضافة نفسها، لأن إضافات Capacitor لا تُعاد من دالة async.
export const isPhoneApp = () => Boolean(window.Capacitor?.isNativePlatform?.())

const isAndroid = () => window.Capacitor?.getPlatform?.() === 'android'

const plugin = () => import('@capacitor/local-notifications')

const STATES = { granted: 'granted', denied: 'denied' }
const stateOf = ({ display }) => STATES[display] ?? 'default'

// في أندرويد الصوت يتبع «القناة» لا الإشعار، والمستخدم يرى أسماءها في إعدادات جواله.
// 4: تظهر أعلى الشاشة مع صوت، و2: تظهر دون صوت
const CHANNELS = {
  loud: { id: 'reminders', name: 'التذكيرات', importance: 4, vibration: true },
  quiet: { id: 'reminders-quiet', name: 'التذكيرات بلا صوت', importance: 2 },
}

// رقم ثابت لكل تذكير من معرّفه، فإعادة جدولته تستبدله ولا تكرره
export function numberOf(id) {
  let hash = 0
  for (const letter of id) hash = (Math.imul(hash, 31) + letter.codePointAt(0)) | 0
  return hash & 0x7fffffff
}

export const phone = {
  async permission() {
    const { LocalNotifications } = await plugin()
    return stateOf(await LocalNotifications.checkPermissions())
  },

  async requestPermission() {
    const { LocalNotifications } = await plugin()
    return stateOf(await LocalNotifications.requestPermissions())
  },

  // أندرويد قد يؤخر التذكير لتوفير البطارية، إلا إذا سمح المستخدم بالوقت الدقيق. وفي iPhone لا يحتاج إذناً
  async exactTiming() {
    if (!isAndroid()) return 'granted'
    const { LocalNotifications } = await plugin()
    return (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted' ? 'granted' : 'denied'
  },

  // يفتح شاشة «المنبهات والتذكيرات» في إعدادات الجوال
  async requestExactTiming() {
    const { LocalNotifications } = await plugin()
    await LocalNotifications.changeExactNotificationSetting()
  },

  // يجعل المجدول في الجوال مطابقاً للقائمة: يلغي ما ليس فيها، ثم يضع ما فيها. list: [{ id, at, title, text, extra }]
  async schedule(list, { sound }) {
    const { LocalNotifications } = await plugin()
    const wanted = new Set(list.map(({ id }) => numberOf(id)))
    const { notifications: pending } = await LocalNotifications.getPending()
    const old = pending.filter(({ id }) => !wanted.has(id)).map(({ id }) => ({ id }))
    if (old.length) await LocalNotifications.cancel({ notifications: old })
    if (!list.length) return
    // اسم النغمة غير موجود عمداً، فيستخدم iPhone نغمة إشعاراته المعتادة
    let system = sound ? { sound: 'default' } : {}
    if (isAndroid()) {
      const channel = sound ? CHANNELS.loud : CHANNELS.quiet
      await LocalNotifications.createChannel(channel)
      // دون الإذن نجدول بوقت تقريبي، وإلا فتحت الإضافة إعدادات الجوال مع كل جدولة
      system = { channelId: channel.id, isExactNotification: (await phone.exactTiming()) === 'granted' }
    }
    await LocalNotifications.schedule({
      notifications: list.map(({ id, at, title, text, extra }) => ({
        id: numberOf(id),
        title,
        body: text,
        extra,
        schedule: { at: new Date(at), allowWhileIdle: true },
        ...system,
      })),
    })
  },

  // ما وصل والتطبيق مغلق يظهر داخله عند فتحه، فلا يبقى مكرراً في مركز الإشعارات
  async clearDelivered() {
    const { LocalNotifications } = await plugin()
    await LocalNotifications.removeAllDeliveredNotifications()
  },

  // أندرويد يعرض الإشعار ولو كان التطبيق مفتوحاً أمام المستخدم، وتذكير التطبيق يكفيه
  onArrive(arrived) {
    if (!isAndroid()) return () => {}
    const listening = plugin().then(({ LocalNotifications }) => LocalNotifications.addListener('localNotificationReceived', arrived))
    return () => listening.then((listener) => listener.remove())
  },

  // يستدعي open عند الضغط على إشعار، ولو كان هو ما فتح التطبيق. ويعيد دالة الإيقاف
  onOpen(open) {
    const listening = plugin().then(({ LocalNotifications }) =>
      LocalNotifications.addListener('localNotificationActionPerformed', ({ actionId, notification }) => {
        if (actionId === 'tap' && notification.extra) open(notification.extra)
      }),
    )
    return () => listening.then((listener) => listener.remove())
  },

  // لون الساعة والبطارية فوق كتلة العنوان
  async matchStatusBar(theme) {
    const { SystemBars, SystemBarsStyle } = await import('@capacitor/core')
    await SystemBars.setStyle({ style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
  },
}

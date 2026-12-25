import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { phone } from '../src/core/phone.js'

const plugin = vi.hoisted(() => ({
  getPending: vi.fn(async () => ({ notifications: [{ id: 5 }] })),
  cancel: vi.fn(async () => {}),
  schedule: vi.fn(async () => {}),
  createChannel: vi.fn(async () => {}),
  checkExactNotificationSetting: vi.fn(async () => ({ exact_alarm: 'denied' })),
  changeExactNotificationSetting: vi.fn(async () => {}),
}))
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: plugin }))

const list = [{ id: 'a', at: 1000, title: 'اتصل', text: 'حان وقته.', extra: { id: 'a' } }]
const scheduled = () => plugin.schedule.mock.lastCall[0].notifications[0]
const platform = (name) => vi.stubGlobal('Capacitor', { isNativePlatform: () => true, getPlatform: () => name })

describe('جدولة التذكيرات في الجوال', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(() => vi.unstubAllGlobals())

  it('أندرويد دون إذن الوقت الدقيق: وقت تقريبي، ولا تُفتح إعدادات الجوال', async () => {
    platform('android')
    await phone.schedule(list, { sound: true })
    expect(scheduled()).toMatchObject({ title: 'اتصل', channelId: 'reminders', isExactNotification: false })
    expect(plugin.createChannel).toHaveBeenCalledWith(expect.objectContaining({ name: 'التذكيرات', importance: 4 }))
    expect(plugin.changeExactNotificationSetting).not.toHaveBeenCalled()
    expect(plugin.cancel).toHaveBeenCalledWith({ notifications: [{ id: 5 }] })
  })

  it('أندرويد بعد السماح: وقت دقيق، وقناة أخرى لمن أوقف الصوت', async () => {
    platform('android')
    plugin.checkExactNotificationSetting.mockResolvedValueOnce({ exact_alarm: 'granted' })
    await phone.schedule(list, { sound: false })
    expect(scheduled()).toMatchObject({ channelId: 'reminders-quiet', isExactNotification: true })
  })

  it('iPhone لا يحتاج قنوات ولا إذن وقت', async () => {
    platform('ios')
    expect(await phone.exactTiming()).toBe('granted')
    await phone.schedule(list, { sound: true })
    expect(scheduled().sound).toBe('default')
    expect(scheduled().channelId).toBeUndefined()
    expect(plugin.createChannel).not.toHaveBeenCalled()
  })
})

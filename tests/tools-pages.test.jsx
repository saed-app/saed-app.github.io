import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { notifier } from '../src/core/notifier.js'
import { useSettings } from '../src/core/settings.jsx'
import { addDays, toDay } from '../src/core/dates.js'
import { tools } from '../src/tools/registry.js'
import { clickButton, readSaved, renderApp, save } from './helpers.jsx'


const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('كل أداة حقيقية', () => {
  it.each(tools.map((tool) => [tool.name, tool]))('«%s» تفتح صفحتها وإعداداتها وإحصائياتها وهي فارغة', async (_, tool) => {
    expect(tool.supportsAdd).toBe(true)
    for (const page of ['', '/settings', '/stats']) {
      const { unmount } = await renderApp({ tools: [tool.id], route: `/tool/${tool.id}${page}` })
      await waitFor(() => expect(document.querySelector('.page').children.length).toBeGreaterThan(1))
      expect(screen.queryByText('ليست جاهزة بعد')).toBeNull()
      unmount()
    }
  })

  it('الرئيسية تعرض ملخص كل أداة تخص اليوم، دون غيرها', async () => {
    await renderApp({ tools: tools.map((tool) => tool.id) })
    for (const tool of tools) expect(Boolean(screen.queryByRole('region', { name: tool.name }))).toBe(Boolean(tool.today))
  })
})

describe('المهام في الواجهة', () => {
  it('زر + يفتح الكتابة، والحفظ يبقى بعد إعادة الفتح', async () => {
    const { unmount } = await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    clickButton('اكتب مهمة')
    await screen.findByRole('dialog', { name: 'مهمة جديدة' })
    type('المهمة', 'دفع الكهرباء')
    clickButton('حفظ')
    expect(await screen.findByText('دفع الكهرباء')).toBeTruthy()
    expect(readSaved('tool:tasks').items[0]).toMatchObject({ text: 'دفع الكهرباء', day: toDay() })
    unmount()
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    expect(await screen.findByText('دفع الكهرباء')).toBeTruthy()
  })

  it('ما كُتب ولم يُحفظ يعود عند إعادة تحميل التطبيق', async () => {
    const { unmount } = await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    clickButton('اكتب مهمة')
    await screen.findByRole('dialog', { name: 'مهمة جديدة' })
    type('المهمة', 'نصف جملة')
    unmount()
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    expect((await screen.findByLabelText('المهمة')).value).toBe('نصف جملة')
  })

  it('«بعد 37 يوماً» تضبط التاريخ', async () => {
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    clickButton('اكتب مهمة')
    await screen.findByRole('dialog', { name: 'مهمة جديدة' })
    type('المهمة', 'موعد')
    clickButton('موعد آخر أو تذكير أو تكرار')
    type('بعد كم يوم', '37')
    clickButton('حفظ')
    await waitFor(() => expect(readSaved('tool:tasks').items[0].day).toBe(addDays(toDay(), 37)))
  })

  it('بعد الحفظ يُفتح القسم الذي ذهبت إليه المهمة', async () => {
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    clickButton('اكتب مهمة')
    await screen.findByRole('dialog', { name: 'مهمة جديدة' })
    type('المهمة', 'تجهيز العرض')
    fireEvent.click(screen.getByRole('radio', { name: 'غداً' }))
    clickButton('حفظ')
    expect(await screen.findByText('تجهيز العرض')).toBeTruthy()
    expect(screen.getByRole('button', { name: /^القادمة/ }).getAttribute('aria-pressed')).toBe('true')
  })

  it('سطر الرئيسية يكتب مهمة لليوم', async () => {
    await renderApp({ tools: ['tasks'] })
    clickButton('اكتب مهمة')
    await screen.findByRole('dialog', { name: 'مهمة جديدة' })
    type('المهمة', 'مكالمة العميل')
    clickButton('حفظ')
    expect(await screen.findByText('مكالمة العميل')).toBeTruthy()
    expect(readSaved('tool:tasks').items[0].day).toBe(toDay())
  })

  it('الإنجاز يمكن التراجع عنه', async () => {
    save('tool:tasks', { items: [{ id: 'a', text: 'مهمة', note: '', day: null, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null }] })
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    fireEvent.click(await screen.findByRole('button', { name: /^بلا موعد/ }))
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز مهمة' }))
    expect(readSaved('tool:tasks').items[0].doneAt).toBeTruthy()
    clickButton('تراجع')
    expect(readSaved('tool:tasks').items[0].doneAt).toBeNull()
  })
})

describe('التذكيرات', () => {
  const missed = { id: 'a', text: 'اتصل بالبنك', note: '', day: addDays(toDay(), -1), time: '08:00', repeat: null, createdAt: 1, setAt: 1, doneAt: null }

  it('ما فات يظهر عند الفتح، و«حسناً» تغلقه ولا يعود', async () => {
    save('tool:tasks', { items: [missed] })
    const { unmount } = await renderApp({ tools: ['tasks'] })
    const reminder = await screen.findByRole('alert')
    expect(within(reminder).getByText('اتصل بالبنك')).toBeTruthy()
    fireEvent.click(within(reminder).getByRole('button', { name: 'حسناً' }))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    unmount()
    await renderApp({ tools: ['tasks'] })
    await act(async () => {})
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('لا تذكير من أداة أزالها المستخدم', async () => {
    save('tool:tasks', { items: [missed] })
    await renderApp({ tools: ['notes'] })
    await act(async () => {})
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('منبه العادة يملأ الشاشة، و«أنجزتها» تعلّمها', async () => {
    const start = vi.spyOn(notifier, 'startAlarm').mockImplementation(() => {})
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    save('tool:habits', { habits: [{ id: 'h', name: 'المشي', days: [0, 1, 2, 3, 4, 5, 6], time, since: toDay(), setAt: 1 }], sound: 'bell' })
    await renderApp({ tools: ['habits'] })
    const alarm = await screen.findByRole('alertdialog')
    // الصوت يبدأ بعد ظهور الشاشة بلحظة
    await waitFor(() => expect(start).toHaveBeenCalledWith('bell'))
    fireEvent.click(within(alarm).getByRole('button', { name: 'أنجزتها' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(readSaved('tool:habits').log.h[toDay()]).toBe(true)
    start.mockRestore()
  })
})

it('تعديلان للإعدادات في اللحظة نفسها يُحفظان معاً', async () => {
  function Both() {
    const { updateSettings } = useSettings()
    return <button type="button" onClick={() => { updateSettings({ sounds: false }); updateSettings({ name: 'سارة' }) }}>غيّر</button>
  }
  await renderApp({ ui: <Both /> })
  clickButton('غيّر')
  expect(readSaved('settings')).toMatchObject({ sounds: false, name: 'سارة' })
})

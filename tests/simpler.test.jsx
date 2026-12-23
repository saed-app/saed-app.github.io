import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { toDay } from '../src/core/dates.js'
import { clickButton, readSaved, renderApp, save } from './helpers.jsx'

const today = toDay()
const task = (id, text, places, more) => ({ id, text, note: '', day: today, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, in: places, ...more })
const project = { id: 'p', title: 'الموقع', state: 'active', day: null, note: '', createdAt: 1 }
const shared = () => {
  save('tool:projects', { items: [project] })
  save('tool:tasks', { items: [task('a', 'أرسل العرض', { tasks: {}, matrix: { spot: 'do', at: 1 }, projects: { spot: 'p', at: 1 }, dayplan: { spot: 'top', day: today, at: 1 } })] })
}
const section = (name) => screen.getByRole('region', { name, hidden: true })

describe('المهمة في الرئيسية مرة واحدة', () => {
  it('تظهر في أول أداة حسب ترتيب المستخدم فقط', async () => {
    shared()
    save('tool:frog', { days: { [today]: { id: 'a', text: 'أرسل العرض', doneAt: null } } })
    const tools = ['tasks', 'matrix', 'projects', 'frog', 'dayplan']
    const { unmount } = await renderApp({ tools })
    expect(await screen.findAllByText('أرسل العرض')).toHaveLength(1)
    expect(within(section('المهام')).getByText('أرسل العرض')).toBeTruthy()
    unmount()
    await renderApp({ tools: ['matrix', 'tasks', 'projects', 'frog', 'dayplan'] })
    expect(await screen.findAllByText('أرسل العرض')).toHaveLength(1)
    expect(within(section('مصفوفة أيزنهاور')).getByText('أرسل العرض')).toBeTruthy()
  })

  it('ما لم يتسع له القسم الأول يظهر في أداته الأخرى', async () => {
    const names = ['أ', 'ب', 'ج', 'د', 'هـ']
    save('tool:tasks', { items: names.map((name, index) => task(`t${index}`, `مهمة ${name}`, { tasks: {}, matrix: { spot: 'do', at: index } })) })
    await renderApp({ tools: ['tasks', 'matrix'] })
    await screen.findByText('مهمة أ')
    for (const name of names) expect(screen.getAllByText(`مهمة ${name}`)).toHaveLength(1)
    expect(within(section('مصفوفة أيزنهاور')).getByText('مهمة هـ')).toBeTruthy()
  })

  it('وبين أوضاع الأداة نفسها، وإنجازها يخفيها من كل مكان', async () => {
    save('profiles', { matrix: { main: 'الشركة', active: null, list: [{ id: 'k1', name: 'المتجر' }] } })
    save('tool:tasks', { items: [task('a', 'أرسل العرض', { matrix: { spot: 'do', at: 1 }, 'matrix@k1': { spot: 'do', at: 1 } })] })
    await renderApp({ tools: ['matrix'] })
    expect(await screen.findAllByText('أرسل العرض')).toHaveLength(1)
    fireEvent.click(screen.getByRole('checkbox', { name: 'إنجاز أرسل العرض', hidden: true }))
    expect(screen.queryByText('أرسل العرض')).toBeNull()
  })
})

describe('نافذة المهمة المختصرة', () => {
  const edit = async (more) => {
    save('tool:projects', { items: [project] })
    save('tool:tasks', { items: [task('a', 'أرسل العرض', { tasks: {}, projects: { spot: 'p', at: 1 } }, more)] })
    await renderApp({ tools: ['tasks', 'projects', 'matrix'], route: '/tool/tasks' })
    fireEvent.click(await screen.findByText('أرسل العرض'))
    return within(await screen.findByRole('dialog', { name: 'تعديل المهمة' }))
  }

  it('الموعد والتذكير ظاهران، والبقية تحت «خيارات أكثر» مع ما اختير منها', async () => {
    const dialog = await edit({ repeat: 'daily', repeatFrom: today, note: 'مع السعر' })
    expect(dialog.getByRole('group', { name: 'الموعد' })).toBeTruthy()
    expect(dialog.getByLabelText('ذكّرني')).toBeTruthy()
    expect(dialog.queryByRole('group', { name: 'التكرار' })).toBeNull()
    for (const text of ['كل يوم بموعد', 'الموقع', 'مع السعر']) expect(dialog.getByText(text)).toBeTruthy()
    clickButton('خيارات أكثر')
    expect(dialog.getByRole('group', { name: 'التكرار' })).toBeTruthy()
    expect(dialog.getAllByRole('group', { name: 'في أي أداة تظهر؟' }).length).toBeGreaterThan(0)
  })

  it('الحفظ دون فتحها لا يمس ما فيها', async () => {
    await edit({ repeat: 'daily', repeatFrom: today, note: 'مع السعر' })
    fireEvent.change(screen.getByLabelText('المهمة'), { target: { value: 'أرسل السعر' } })
    clickButton('حفظ')
    expect(readSaved('tool:tasks').items[0]).toMatchObject({ text: 'أرسل السعر', repeat: 'daily', note: 'مع السعر', in: { tasks: {}, projects: { spot: 'p' } } })
  })
})

it('التذكيرات تبقى «كل يوم»، فالفرق بين اليوميتين في المهام فقط', async () => {
  save('tool:reminders', { items: [] })
  await renderApp({ tools: ['reminders'], route: '/tool/reminders' })
  clickButton('تذكير جديد')
  expect(within(await screen.findByRole('group', { name: 'التكرار' })).getByText('كل يوم')).toBeTruthy()
})

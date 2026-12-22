import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ambient } from '../src/core/ambient.js'
import { addDays, toDay } from '../src/core/dates.js'
import { clickButton, readSaved, renderApp, save } from './helpers.jsx'

const task = (id, text, more) => ({ id, text, note: '', day: null, time: null, repeat: null, createdAt: 1, setAt: 1, doneAt: null, ...more })
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
// الحقل يقرأ ما حُفظ فيه أولاً، ثم يقبل الكتابة
const add = async (label, value, button = 'أضف') => {
  await act(async () => {})
  type(label, value)
  fireEvent.click(within(screen.getByLabelText(label).closest('form')).getByRole('button', { name: button }))
}

describe('التقنيات تعمل على المهام نفسها', () => {
  it('المهمة المكتوبة في المصفوفة تظهر في المهام، ونقلها لا يكررها', async () => {
    const { unmount } = await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'أضف إلى مهم غير عاجل' }))
    type('المهمة', 'خطة السنة')
    clickButton('حفظ')
    const plan = screen.getByRole('region', { name: 'مهم غير عاجل' })
    fireEvent.click(await within(plan).findByText('خطة السنة'))
    fireEvent.click(screen.getByRole('radio', { name: 'مهم وعاجل' }))
    clickButton('حفظ')
    expect(await within(screen.getByRole('region', { name: 'مهم وعاجل' })).findByText('خطة السنة')).toBeTruthy()
    expect(readSaved('tool:tasks').items).toHaveLength(1)
    unmount()
    await renderApp({ tools: ['tasks'], route: '/tool/tasks' })
    expect(await screen.findByText('خطة السنة')).toBeTruthy()
  })

  it('المهمة الموجودة تُختار من «من مهامك»، وإخراجها لا يحذفها', async () => {
    save('tool:tasks', { items: [task('a', 'مراجعة العقد')] })
    await renderApp({ tools: ['abcde'], route: '/tool/abcde' })
    fireEvent.click(await screen.findByText('مراجعة العقد'))
    clickButton('حفظ')
    expect(readSaved('tool:abcde').place.a.spot).toBe('a')
    fireEvent.click(within(screen.getByRole('region', { name: 'لا بد منها' })).getByText('مراجعة العقد'))
    clickButton('أخرجها من هنا وأبقها في مهامي')
    expect(readSaved('tool:abcde').place).toEqual({})
    expect(readSaved('tool:tasks').items).toHaveLength(1)
  })

  it('خطة 1-3-5 لا تقبل أكثر من العدد، والعدد يتغير من الإعدادات', async () => {
    save('tool:tasks', { items: [task('a', 'التقرير')] })
    save('tool:plan135', { place: { a: { spot: 'big', day: toDay(), at: 1 } } })
    const { unmount } = await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    expect((await screen.findByRole('button', { name: 'أضف إلى كبيرة' })).disabled).toBe(true)
    unmount()
    const settings = await renderApp({ tools: ['plan135'], route: '/tool/plan135/settings' })
    fireEvent.click(await screen.findByRole('button', { name: 'زيادة المهام الكبيرة' }))
    expect(readSaved('tool:plan135').big).toBe(2)
    settings.unmount()
    await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    expect((await screen.findByRole('button', { name: 'أضف إلى كبيرة' })).disabled).toBe(false)
  })

  it('خطة أمس لا تظهر اليوم إلا إذا نقلها المستخدم', async () => {
    save('tool:tasks', { items: [task('a', 'التقرير')] })
    save('tool:plan135', { place: { a: { spot: 'big', day: addDays(toDay(), -1), at: 1 } }, showTray: false })
    await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    await screen.findByText(/بقي من خطة سابقة/)
    expect(screen.queryByText('التقرير')).toBeNull()
    clickButton('انقلها إلى اليوم')
    expect(await screen.findByText('التقرير')).toBeTruthy()
  })

  it('لوحة العمل: الإنجاز ينقل المهمة إلى «تمت»، والعمود الممتلئ لا يقبل زيادة', async () => {
    save('tool:tasks', { items: [task('a', 'تصميم'), task('b', 'برمجة')] })
    save('tool:kanban', { place: { a: { spot: 'doing', at: 1 }, b: { spot: 'todo', at: 2 } }, limit: 1 })
    await renderApp({ tools: ['kanban'], route: '/tool/kanban' })
    expect((await screen.findByRole('button', { name: 'أضف إلى أعمل عليها' })).disabled).toBe(true)
    fireEvent.click(screen.getByRole('checkbox', { name: 'إنجاز تصميم' }))
    expect(await within(screen.getByRole('region', { name: 'تمت' })).findByText('تصميم')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'أضف إلى أعمل عليها' }).disabled).toBe(false)
  })
})

describe('أدوات أخرى', () => {
  it('صندوق الوارد: الفرز ينقل إلى المهام، والتراجع يعيد كل شيء', async () => {
    await renderApp({ tools: ['inbox', 'tasks'], route: '/tool/inbox' })
    await screen.findByLabelText('اكتب ما في بالك')
    await add('اكتب ما في بالك', 'أتصل بالمورد', 'ضعه')
    fireEvent.click(await screen.findByRole('button', { name: 'ابدأ الفرز' }))
    fireEvent.click(screen.getByRole('button', { name: /^لليوم/ }))
    expect(readSaved('tool:tasks').items[0]).toMatchObject({ text: 'أتصل بالمورد', day: toDay() })
    expect(readSaved('tool:inbox').items).toHaveLength(0)
    clickButton('تراجع')
    expect(readSaved('tool:tasks').items).toHaveLength(0)
    expect(readSaved('tool:inbox').items).toHaveLength(1)
  })

  it('الاجتماعات: المطلوب يصير مهمة، والصفحة تبقى مفتوحة بعد إعادة التحميل', async () => {
    const { unmount } = await renderApp({ tools: ['meetings'], route: '/tool/meetings' })
    fireEvent.click(await screen.findByRole('button', { name: 'اجتماع جديد' }))
    type('عنوان الاجتماع', 'مراجعة الميزانية')
    await add('من سيفعل ماذا؟', 'إرسال الأرقام')
    clickButton('مهامي')
    await waitFor(() => expect(readSaved('tool:tasks')?.items[0]).toMatchObject({ text: 'إرسال الأرقام', note: 'مراجعة الميزانية' }))
    unmount()
    await renderApp({ tools: ['meetings'], route: '/tool/meetings' })
    expect((await screen.findByLabelText('عنوان الاجتماع')).value).toBe('مراجعة الميزانية')
  })

  it('مصفوفة القرار: لا تظهر النتيجة قبل اكتمال التقييم', async () => {
    await renderApp({ tools: ['decision'], route: '/tool/decision' })
    fireEvent.click(await screen.findByRole('button', { name: 'قرار جديد' }))
    await add('خيار', 'العرض الأول')
    await add('خيار', 'العرض الثاني')
    await add('السعر، أو الجودة، أو السرعة', 'السعر')
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'العرض الأول في السعر' })).getByRole('radio', { name: '5' }))
    expect(screen.queryByText('الأقرب لك')).toBeNull()
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'العرض الثاني في السعر' })).getByRole('radio', { name: '2' }))
    expect(screen.getByText('الأقرب لك')).toBeTruthy()
  })

  it('التركيز: صوت الخلفية يعمل مع المؤقت، ويستمر في صفحة أخرى، ويتوقف معه', async () => {
    const play = vi.spyOn(ambient, 'play').mockImplementation(() => {})
    const stop = vi.spyOn(ambient, 'stop').mockImplementation(() => {})
    const { unmount } = await renderApp({ tools: ['focus'], route: '/tool/focus' })
    fireEvent.click(await screen.findByRole('radio', { name: 'مطر' }))
    expect(play).not.toHaveBeenCalled()
    clickButton('ابدأ')
    expect(play).toHaveBeenLastCalledWith('rain', 60)
    stop.mockClear()
    clickButton('إيقاف مؤقت')
    expect(stop).toHaveBeenCalled()
    clickButton('أكمل')
    unmount()
    play.mockClear()
    await renderApp({ tools: ['focus'], route: '/' })
    expect(play).toHaveBeenLastCalledWith('rain', 60)
  })
})

describe('المتجر', () => {
  it('البحث والمجموعات يصفّيان الأدوات', async () => {
    await renderApp({ route: '/store' })
    type('ابحث عن أداة', 'ايزنهاور')
    expect(screen.getByText('مصفوفة أيزنهاور')).toBeTruthy()
    expect(screen.queryByText('المصروفات')).toBeNull()
    type('ابحث عن أداة', '')
    fireEvent.click(screen.getByRole('radio', { name: 'الوقت' }))
    expect(screen.getByText('بومودورو')).toBeTruthy()
    expect(screen.queryByText('مصفوفة أيزنهاور')).toBeNull()
    fireEvent.click(screen.getByText('بومودورو'))
    await waitFor(() => expect(screen.getByText('كيف تستخدمها؟')).toBeTruthy())
  })
})

describe('الإحصائيات بعد أول استخدام', () => {
  it('تقييم يوم واحد لا يعطل إحصائيات بداية اليوم', async () => {
    const yesterday = addDays(toDay(), -1)
    save('tool:dayplan', { days: { [yesterday]: { top: [], startedAt: 1, closedAt: 1, note: '', mood: 3 } } })
    await renderApp({ tools: ['dayplan'], route: '/tool/dayplan/stats' })
    expect(await screen.findByText('كيف كانت أيامك؟')).toBeTruthy()
    expect(screen.getByText('جيد')).toBeTruthy()
  })
})

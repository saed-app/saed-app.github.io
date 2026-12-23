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

const saved = (id) => readSaved('tool:tasks').items.find((item) => item.id === id)
const placed = (id, text, places, more) => task(id, text, { in: places, ...more })

describe('مهام كل تقنية لها وحدها', () => {
  it('المهمة المكتوبة في المصفوفة لا تظهر في المهام، ونقلها لا يكررها', async () => {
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
    await renderApp({ tools: ['tasks', 'matrix'], route: '/tool/tasks' })
    expect(await screen.findByText('ماذا عليك اليوم؟')).toBeTruthy()
    expect(screen.queryByText('خطة السنة')).toBeNull()
  })

  it('مهام الأدوات الأخرى لا تظهر في التقنية قبل أن يطلبها المستخدم', async () => {
    save('tool:tasks', { items: [task('a', 'مراجعة العقد')] })
    await renderApp({ tools: ['tasks', 'abcde'], route: '/tool/abcde' })
    await screen.findByRole('button', { name: 'عبّئ القالب' })
    expect(screen.queryByText('مراجعة العقد')).toBeNull()
  })

  it('التعبئة التلقائية توزع المهام، والمستخدم يعدّل قبل الحفظ، والتراجع يعيد كل شيء', async () => {
    save('tool:tasks', { items: [task('a', 'متأخرة', { day: addDays(toDay(), -2) }), task('b', 'قادمة', { day: addDays(toDay(), 5) }), task('c', 'لا أريدها')] })
    await renderApp({ tools: ['tasks', 'matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'عبّئ القالب' }))
    expect(screen.getByLabelText('مكان متأخرة').value).toBe('do')
    expect(screen.getByLabelText('مكان قادمة').value).toBe('plan')
    fireEvent.change(screen.getByLabelText('مكان قادمة'), { target: { value: 'delegate' } })
    fireEvent.change(screen.getByLabelText('مكان لا أريدها'), { target: { value: '' } })
    clickButton('حفظ')
    expect(await within(screen.getByRole('region', { name: 'عاجل غير مهم' })).findByText('قادمة')).toBeTruthy()
    expect(saved('a').in).toMatchObject({ tasks: {}, matrix: { spot: 'do' } })
    expect(saved('c').in).toBeUndefined()
    clickButton('تراجع')
    expect(saved('a').in).toBeUndefined()
  })

  it('تقنية تُعبأ من تقنية أخرى، وما يُنجز هنا يُنجز هناك', async () => {
    save('tool:tasks', { items: [placed('a', 'العقد', { matrix: { spot: 'do', at: 1 } }), placed('b', 'الأرشيف', { matrix: { spot: 'drop', at: 2 } })] })
    const { unmount } = await renderApp({ tools: ['matrix', 'abcde'], route: '/tool/abcde' })
    fireEvent.click(await screen.findByRole('button', { name: 'عبّئ القالب' }))
    expect(screen.getByLabelText('مكان العقد').value).toBe('a')
    expect(screen.getByLabelText('مكان الأرشيف').value).toBe('e')
    clickButton('حفظ')
    fireEvent.click(await screen.findByRole('checkbox', { name: 'إنجاز العقد' }))
    unmount()
    await renderApp({ tools: ['matrix', 'abcde'], route: '/tool/matrix' })
    expect((await screen.findByRole('checkbox', { name: 'إنجاز العقد' })).getAttribute('aria-checked')).toBe('true')
  })

  it('«بنفسي» يبدأ فارغاً، ومن دون مهام أخرى تظهر رسالة', async () => {
    save('tool:tasks', { items: [task('a', 'العقد')] })
    const { unmount } = await renderApp({ tools: ['tasks', 'matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'عبّئ القالب' }))
    fireEvent.click(screen.getByRole('radio', { name: 'بنفسي' }))
    expect(screen.getByLabelText('مكان العقد').value).toBe('')
    expect(screen.getByRole('button', { name: 'حفظ' }).disabled).toBe(true)
    clickButton('إلغاء')
    unmount()
    await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    fireEvent.click(await screen.findByRole('button', { name: 'عبّئ القالب' }))
    expect(screen.getByText(/لا مهام في أدواتك الأخرى/)).toBeTruthy()
  })

  it('المشاركة تظهر المهمة في أداة أخرى، وإلغاء الأداة ينقلها، والحذف لا يمس الأخرى', async () => {
    save('tool:tasks', { items: [placed('a', 'العقد', { abcde: { spot: 'a', at: 1 } })] })
    await renderApp({ tools: ['tasks', 'abcde'], route: '/tool/abcde' })
    fireEvent.click(await screen.findByText('العقد'))
    fireEvent.click(screen.getByRole('button', { name: 'المهام', pressed: false }))
    clickButton('حفظ')
    expect(Object.keys(saved('a').in)).toEqual(['abcde', 'tasks'])
    fireEvent.click(await screen.findByText('العقد'))
    clickButton('حذف')
    expect(Object.keys(saved('a').in)).toEqual(['tasks'])
    expect(screen.getByText('خرجت من هنا، وبقيت في أداتها الأخرى.')).toBeTruthy()
  })

  it('المهمة التي وصلت من أداة أخرى تنتظر اختيار مكانها', async () => {
    save('tool:tasks', { items: [placed('a', 'العقد', { tasks: {}, moscow: { at: 1 } })] })
    await renderApp({ tools: ['tasks', 'moscow'], route: '/tool/moscow' })
    fireEvent.click(await screen.findByText('العقد'))
    fireEvent.click(screen.getByRole('radio', { name: 'يمكن' }))
    clickButton('حفظ')
    expect(saved('a').in.moscow.spot).toBe('could')
  })

  it('خطة 1-3-5 لا تقبل أكثر من العدد، والعدد يتغير من الإعدادات', async () => {
    save('tool:tasks', { items: [placed('a', 'التقرير', { plan135: { spot: 'big', day: toDay(), at: 1 } })] })
    const { unmount } = await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    expect((await screen.findByRole('button', { name: 'أضف إلى كبيرة' })).disabled).toBe(true)
    unmount()
    const settings = await renderApp({ tools: ['plan135'], route: '/tool/plan135/settings' })
    fireEvent.click(await screen.findByRole('button', { name: 'زيادة المهام الكبيرة' }))
    expect(readSaved('tool:plan135').big).toBe(2)
    type('اسم «كبيرة»', 'الأهم اليوم')
    settings.unmount()
    await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    expect((await screen.findByRole('button', { name: 'أضف إلى الأهم اليوم' })).disabled).toBe(false)
  })

  it('خطة أمس لا تظهر اليوم إلا إذا نقلها المستخدم', async () => {
    save('tool:tasks', { items: [placed('a', 'التقرير', { plan135: { spot: 'big', day: addDays(toDay(), -1), at: 1 } })] })
    await renderApp({ tools: ['plan135'], route: '/tool/plan135' })
    await screen.findByText(/بقي من خطة سابقة/)
    expect(screen.queryByText('التقرير')).toBeNull()
    clickButton('انقلها إلى اليوم')
    expect(await screen.findByText('التقرير')).toBeTruthy()
  })

  it('لوحة العمل: الإنجاز ينقل المهمة إلى «تمت»، والعمود الممتلئ لا يقبل زيادة', async () => {
    save('tool:tasks', { items: [placed('a', 'تصميم', { kanban: { spot: 'doing', at: 1 } }), placed('b', 'برمجة', { kanban: { spot: 'todo', at: 2 } })] })
    save('tool:kanban', { limit: 1 })
    await renderApp({ tools: ['kanban'], route: '/tool/kanban' })
    expect((await screen.findByRole('button', { name: 'أضف إلى أعمل عليها' })).disabled).toBe(true)
    fireEvent.click(screen.getByRole('checkbox', { name: 'إنجاز تصميم' }))
    expect(await within(screen.getByRole('region', { name: 'تمت' })).findByText('تصميم')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'أضف إلى أعمل عليها' }).disabled).toBe(false)
  })

  it('المشاريع: حذف المشروع يحذف خطواته إلا المشتركة، والتراجع يعيدها', async () => {
    save('tool:projects', { items: [{ id: 'p', title: 'الموقع', state: 'active', day: null, note: '', createdAt: 1 }], openId: 'p' })
    save('tool:tasks', { items: [placed('a', 'التصميم', { projects: { spot: 'p', at: 1 } }), placed('b', 'العقد', { tasks: {}, projects: { spot: 'p', at: 2 } })] })
    await renderApp({ tools: ['projects'], route: '/tool/projects' })
    await screen.findByText('التصميم')
    clickButton('حذف')
    expect(readSaved('tool:tasks').items.map((item) => [item.id, Object.keys(item.in)])).toEqual([['b', ['tasks']]])
    clickButton('تراجع')
    expect(readSaved('tool:tasks').items).toHaveLength(2)
    expect(saved('b').in.projects.spot).toBe('p')
  })

  it('تقسيم اليوم: التعبئة تضع كل مهمة في ساعة فارغة، دون أن تشاركها', async () => {
    save('tool:tasks', { items: [task('a', 'العقد', { day: addDays(toDay(), 1) }), task('b', 'التقرير')] })
    await renderApp({ tools: ['tasks', 'timeblock'], route: '/tool/timeblock' })
    fireEvent.click(await screen.findByRole('button', { name: 'اليوم التالي' }))
    clickButton('عبّئ القالب')
    clickButton('حفظ')
    expect(readSaved('tool:timeblock').items.map((item) => [item.title, item.from])).toEqual([['العقد', '08:00'], ['التقرير', '09:00']])
    expect(saved('a').in).toBeUndefined()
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
  it('البحث والأقسام يصفّيان الأدوات', async () => {
    await renderApp({ route: '/store' })
    type('ابحث عن أداة', 'ايزنهاور')
    expect(screen.getByText('مصفوفة أيزنهاور')).toBeTruthy()
    expect(screen.queryByText('المصروفات')).toBeNull()
    type('ابحث عن أداة', '')
    const topic = screen.getByRole('combobox', { name: /حسب ما تحتاجه/ })
    fireEvent.change(topic, { target: { value: 'time' } })
    expect(screen.getByText('بومودورو')).toBeTruthy()
    expect(screen.queryByText('المصروفات')).toBeNull()
    fireEvent.change(topic, { target: { value: '' } })
    expect(screen.getByText('المصروفات')).toBeTruthy()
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

describe('سطر الكتابة أسفل الشاشة', () => {
  it('لكل أداة كلمة تناسبها', async () => {
    const { unmount } = await renderApp({ tools: ['matrix'], route: '/tool/matrix' })
    expect(await screen.findByRole('button', { name: 'أضف مهمة إلى المصفوفة' })).toBeTruthy()
    unmount()
    await renderApp({ tools: ['notes'], route: '/tool/notes' })
    expect(await screen.findByRole('button', { name: 'اكتب ملاحظة' })).toBeTruthy()
  })

  it('سطر «ثلاث نتائج» و«اليوميات» ينقل إلى خانة الكتابة', async () => {
    const { unmount } = await renderApp({ tools: ['three'], route: '/tool/three' })
    fireEvent.click(await screen.findByRole('button', { name: 'اكتب نتيجة' }))
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('النتيجة 1')))
    unmount()
    await renderApp({ tools: ['journal'], route: '/tool/journal' })
    fireEvent.click(await screen.findByRole('button', { name: 'اكتب عن يومك' }))
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('يومياتك')))
  })

  it.each([
    ['inbox', 'اكتب ما في بالك'],
    ['batch', 'مهمة سريعة'],
    ['frog', 'أصعب مهمة اليوم'],
    ['ivylee', 'أضف إلى القائمة'],
    ['timelog', 'على ماذا تعمل؟'],
    ['dayplan', 'أضف إلى اليوم'],
  ])('%s: خانته نفسها في الأسفل ولا تتكرر في الصفحة', async (id, label) => {
    await renderApp({ tools: [id], route: `/tool/${id}` })
    const field = await screen.findByLabelText(label)
    expect(field.closest('#write-slot')).toBeTruthy()
  })
})

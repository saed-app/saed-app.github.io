import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { addDays, addMonths, atTime, firstOfMonth, toDay } from '../src/core/dates.js'
import * as contacts from '../src/tools/contacts/views.jsx'
import * as dues from '../src/tools/dues/logic.js'
import * as expenses from '../src/tools/expenses/logic.js'
import * as renewals from '../src/tools/renewals/logic.js'
import { clickButton, readSaved, renderApp, save } from './helpers.jsx'

const TODAY = '2026-12-24'
const NOON = atTime(TODAY, '12:00')
const today = toDay()
const type = (label, value) => fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })
const due = (id, more) => ({ id, kind: 'in', who: 'أحمد', amount: 1000, day: null, note: '', project: null, payments: [], setAt: 1, ...more })
const renewal = (id, more) => ({ id, title: 'السجل التجاري', category: 'رخصة', day: today, months: 12, before: 30, amount: 0, note: '', project: null, setAt: 1, history: [], ...more })
const person = (id, name, more) => ({ id, name, company: '', phone: '', email: '', note: '', last: null, ...more })
const spent = (id, amount, more) => ({ id, amount, category: 'أخرى', note: '', day: today, createdAt: 1, ...more })

describe('المستحقات', () => {
  it('الدفعات تُنقص الباقي دون كسور غريبة، والمكتمل يخرج من القائمة', () => {
    let items = [due('a', { amount: 0.3 }), due('b', { kind: 'out', who: 'المورد' })]
    items = dues.addPayment(items, 'a', '٠٫١', TODAY)
    expect(dues.leftOf(items[0])).toBe(0.2)
    items = dues.addPayment(items, 'a', '0.2', TODAY)
    expect(dues.openDues(items).map((item) => item.id)).toEqual(['b'])
    expect(dues.settledDues(items).map((item) => item.id)).toEqual(['a'])
    expect([dues.totalLeft(items, 'in'), dues.totalLeft(items, 'out'), dues.paidInMonth(items, 'in', TODAY)]).toEqual([0, 1000, 0.3])
  })

  it('التذكير يوم الدفع لما بقي منه شيء، ويتوقف من الضبط', () => {
    const items = [due('a', { day: TODAY }), due('b', { day: '2026-12-25' }), due('c', { day: TODAY, payments: [{ id: 'x', amount: 1000, day: TODAY }] }), due('d', { day: TODAY, setAt: NOON })]
    const data = { ...dues.DATA.defaults, items }
    expect(dues.alerts(data, NOON).map((alert) => alert.text)).toEqual(['بقي لك 1,000 ريال'])
    expect(dues.alerts({ ...data, remind: false }, NOON)).toEqual([])
  })

  it('إضافة مبلغ ثم دفعتين حتى يكتمل، والتراجع يعيد آخر دفعة', async () => {
    await renderApp({ tools: ['dues'], route: '/tool/dues' })
    clickButton('أضف مبلغاً لك أو عليك')
    await screen.findByRole('dialog', { name: 'مبلغ جديد' })
    type('الاسم', 'مؤسسة النور')
    type('كم؟', '500')
    clickButton('حفظ')
    const pay = async (amount) => {
      fireEvent.click(await screen.findByRole('button', { name: 'سجّل دفعة: مؤسسة النور' }))
      if (amount) type('كم دفع أو دفعت؟', amount)
      clickButton('حفظ')
    }
    await pay('200')
    expect(screen.getByText('وصلك 200 من 500')).toBeTruthy()
    await pay()
    expect(screen.queryByText('لك عند غيرك')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /المكتملة/ }))
    expect(screen.getByText('مؤسسة النور')).toBeTruthy()
    clickButton('تراجع')
    expect(readSaved('tool:dues').items[0].payments.map((payment) => payment.amount)).toEqual([200])
  })

  it('حذف دفعة خاطئة من نافذة المبلغ', async () => {
    save('tool:dues', { items: [due('a', { payments: [{ id: 'x', amount: 300, day: today }] })] })
    await renderApp({ tools: ['dues'], route: '/tool/dues' })
    fireEvent.click(await screen.findByText('أحمد'))
    fireEvent.click(await screen.findByRole('button', { name: 'حذف دفعة 300' }))
    clickButton('حفظ')
    expect(readSaved('tool:dues').items[0]).toMatchObject({ amount: 1000, payments: [] })
  })

  it('الرئيسية تعرض ما حان موعده فقط', async () => {
    save('tool:dues', { items: [due('a', { day: addDays(today, -2) }), due('b', { who: 'خالد', day: addDays(today, 5) }), due('c', { who: 'سعد' })] })
    await renderApp({ tools: ['dues'] })
    expect(await screen.findByText('أحمد')).toBeTruthy()
    expect(screen.queryByText('خالد')).toBeNull()
    expect(screen.queryByText('سعد')).toBeNull()
  })
})

describe('التجديدات', () => {
  it('الموعد القادم يُحسب من يوم الانتهاء، ويتجاوز ما مضى', () => {
    expect(renewals.nextDay({ day: '2026-12-30', months: 12 }, TODAY)).toBe('2027-12-30')
    expect(renewals.nextDay({ day: '2026-08-31', months: 1 }, TODAY)).toBe('2026-12-31')
    expect(renewals.yearCost([{ amount: 100, months: 1 }, { amount: 600, months: 24 }])).toBe(1500)
  })

  it('يذكّر قبل الانتهاء، ثم يوم الانتهاء، ولا يذكّر بما طُلب دون تذكير', () => {
    const at = (day, more) => renewals.alerts({ items: [renewal('a', { day, ...more })] }, NOON).map((alert) => alert.text)
    expect(at('2027-01-20')).toEqual(['اقترب موعد تجديده.'])
    expect(at('2027-03-20')).toEqual([])
    expect(at(TODAY)).toEqual(['ينتهي اليوم.'])
    expect(at('2026-12-20')).toEqual(['انتهى ولم تجدده بعد.'])
    expect(at(TODAY, { before: null })).toEqual([])
    expect(at('2027-01-20', { setAt: NOON })).toEqual([])
  })

  it('إضافة رخصة، ثم «جددته» تنقل موعدها سنة وتُحفظ في التقرير', async () => {
    const day = addDays(today, 10)
    save('tool:renewals', { items: [renewal('a', { day, amount: 1200 })] })
    const { unmount } = await renderApp({ tools: ['renewals'], route: '/tool/renewals' })
    // في كتلة العنوان وفي سطر الرخصة
    expect(await screen.findAllByText('بقي 10 أيام')).toHaveLength(2)
    clickButton('جددته: السجل التجاري')
    await screen.findByRole('dialog', { name: 'تجديد: السجل التجاري' })
    clickButton('جددته')
    expect(readSaved('tool:renewals').items[0]).toMatchObject({ day: addMonths(day, 12), history: [{ day: today, amount: 1200 }] })
    expect(screen.queryByRole('button', { name: 'جددته: السجل التجاري' })).toBeNull()
    unmount()
    await renderApp({ tools: ['renewals'], route: '/tool/renewals/stats' })
    expect(within((await screen.findByText('ما جددته')).closest('section')).getByText('السجل التجاري')).toBeTruthy()
  })

  it('الإضافة من السطر، والمبلغ الخاطئ لا يُحفظ', async () => {
    await renderApp({ tools: ['renewals'], route: '/tool/renewals' })
    clickButton('أضف رخصة أو عقداً أو اشتراكاً')
    await screen.findByRole('dialog', { name: 'تجديد جديد' })
    type('ما الذي ينتهي؟', 'عقد الإيجار')
    type('التكلفة', 'كثير')
    expect(screen.getByRole('button', { name: 'حفظ' }).disabled).toBe(true)
    type('التكلفة', '')
    clickButton('حفظ')
    expect(readSaved('tool:renewals').items[0]).toMatchObject({ title: 'عقد الإيجار', amount: 0, months: 12, before: 30 })
  })
})

describe('جهات العمل: المرحلة والمتابعة', () => {
  it('المحفوظ من قبل يُفتح ويُحفظ مع مرحلته الجديدة', async () => {
    save('tool:contacts', { items: [person('a', 'أحمد'), person('b', 'خالد', { stage: 'deal' })] })
    await renderApp({ tools: ['contacts'], route: '/tool/contacts' })
    fireEvent.click(await screen.findByText('أحمد'))
    fireEvent.click(await screen.findByText('وصله العرض'))
    clickButton('حفظ')
    expect(readSaved('tool:contacts').items[0]).toMatchObject({ name: 'أحمد', stage: 'offer', next: null })
    fireEvent.click(screen.getByText('اتفقنا 1'))
    expect(screen.queryByText('أحمد')).toBeNull()
    expect(screen.getByText('خالد')).toBeTruthy()
  })

  it('«تواصلت اليوم» تنهي المتابعة التي حان وقتها دون القادمة', async () => {
    const later = addDays(today, 9)
    save('tool:contacts', { items: [person('a', 'أحمد', { next: today }), person('b', 'خالد', { next: later })] })
    await renderApp({ tools: ['contacts'], route: '/tool/contacts' })
    await screen.findByText('أحمد')
    for (const button of screen.getAllByRole('button', { name: 'تواصلت اليوم' })) fireEvent.click(button)
    expect(readSaved('tool:contacts').items.map((item) => item.next)).toEqual([null, later])
  })

  it('التذكير يوم المتابعة، والرئيسية تعرضها', async () => {
    expect(contacts.alerts({ items: [{ id: 'a', name: 'أحمد', company: '', next: TODAY, nextSetAt: 1 }, { id: 'b', name: 'ب' }] }, NOON)).toMatchObject([{ title: 'تابع أحمد' }])
    save('tool:contacts', { items: [person('a', 'أحمد', { next: today, nextSetAt: Date.now() }), person('b', 'خالد')] })
    await renderApp({ tools: ['contacts'] })
    expect(await screen.findByText('المتابعة اليوم')).toBeTruthy()
    expect(screen.queryByText('خالد')).toBeNull()
  })
})

describe('المصروفات والدخل', () => {
  it('المحفوظ من قبل كله مصروفات، والربح يخصمها من الدخل', () => {
    const items = [spent('a', 100), spent('b', 0.1), spent('c', 500, { kind: 'in', project: 'p' })]
    expect(expenses.profitOf(items)).toBe(399.9)
    expect(expenses.forProject({ items, currency: 'ريال' }, 'p')).toMatchObject({ amount: 0, income: 500, rows: [{ income: true }] })
  })

  it('من لم يسجل دخلاً لا يرى الربح', async () => {
    save('tool:expenses', { items: [spent('a', 100)] })
    await renderApp({ tools: ['expenses'], route: '/tool/expenses' })
    expect(await screen.findByText('صرفتها هذا الشهر')).toBeTruthy()
    expect(screen.queryByText('الربح')).toBeNull()
  })

  it('إضافة دخل تظهر الربح، ولا تدخل في المصروف ولا الميزانية', async () => {
    save('tool:expenses', { budget: 1000, items: [spent('a', 100)] })
    const { unmount } = await renderApp({ tools: ['expenses'], route: '/tool/expenses' })
    fireEvent.click(await screen.findByRole('button', { name: 'أضف مصروفاً أو دخلاً' }))
    fireEvent.click(await screen.findByRole('radio', { name: 'دخل' }))
    expect(screen.getByRole('dialog', { name: 'دخل جديد' })).toBeTruthy()
    type('المبلغ', '700')
    clickButton('حفظ')
    expect(readSaved('tool:expenses').items[1]).toMatchObject({ kind: 'in', amount: 700, category: 'مبيعات' })
    expect(screen.getByText('الربح').closest('.stat').textContent).toContain('600')
    expect(screen.getByText('بقي 900 ريال')).toBeTruthy()
    unmount()
    await renderApp({ tools: ['expenses'], route: '/tool/expenses/stats' })
    expect(await screen.findByText('ربح آخر 6 أشهر')).toBeTruthy()
  })
})

describe('مع المشاريع', () => {
  it('صفحة المشروع تعرض دخله ومستحقاته وتجديداته، والضغط يفتحها', async () => {
    save('tool:projects', { items: [{ id: 'p', title: 'الموقع', state: 'active', day: null, note: '', createdAt: 1 }], openId: 'p' })
    save('tool:expenses', { items: [spent('a', 100, { project: 'p' }), spent('b', 900, { project: 'p', kind: 'in', note: 'دفعة أولى' })] })
    save('tool:dues', { items: [due('d', { project: 'p' })] })
    save('tool:renewals', { items: [renewal('r', { project: 'p', title: 'النطاق', day: firstOfMonth(addMonths(today, 4)) })] })
    await renderApp({ tools: ['projects', 'expenses', 'dues', 'renewals'], route: '/tool/projects' })
    expect((await screen.findByText('الدخل')).closest('.stat').textContent).toContain('900')
    expect(screen.getByText('النطاق')).toBeTruthy()
    fireEvent.click(screen.getByText('لك: أحمد'))
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'تعديل المبلغ' })).toBeTruthy())
  })
})

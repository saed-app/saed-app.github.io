import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { clickButton, currentPath, readSaved, renderApp, save } from './helpers.jsx'

vi.mock('../src/tools/registry.js', () => import('./fixtures/registry.jsx'))

const bottomBar = () => screen.queryByRole('navigation', { name: 'الشريط السفلي' })

describe('الرئيسية', () => {
  it('دون أدوات: ترحيب وزر «أدوات» يفتح المتجر', async () => {
    await renderApp()
    expect(screen.getByRole('heading', { name: 'أهلاً بك' })).toBeTruthy()
    clickButton('أضف أداة')
    expect(await screen.findByRole('heading', { name: 'المتجر' })).toBeTruthy()
  })

  it('يرحب بالاسم المحفوظ', async () => {
    await renderApp({ settings: { name: '  أحمد ' } })
    expect(screen.getByRole('heading', { name: 'أهلاً يا أحمد' })).toBeTruthy()
  })

  it('مع وجود أدوات: يعرض اليوم والتاريخ الهجري', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-09T12:00:00') })
    await renderApp({ tools: ['ready'] })
    expect(screen.getByText('الاثنين')).toBeTruthy()
    expect(document.querySelector('.today-date').textContent).toContain('1448')
    expect(screen.queryByRole('button', { name: 'أضف أداة' })).toBeNull()
  })

  it('يعرض التاريخ الميلادي حسب الإعداد', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-09T12:00:00') })
    await renderApp({ tools: ['ready'], settings: { homeDate: 'gregorian' } })
    expect(document.querySelector('.today-date').textContent).toContain('2026')
  })
})

describe('المتجر', () => {
  it('يعرض كل الأدوات دون علامة للمضافة', async () => {
    await renderApp({ route: '/store', tools: ['ready'] })
    expect(screen.getByText('وصف الأداة الجاهزة')).toBeTruthy()
    expect(screen.getByText('وصف الأداة غير الجاهزة')).toBeTruthy()
    expect(screen.queryByText('مضافة')).toBeNull()
  })

  it('الضغط على أداة يفتح صفحة التعريف بها', async () => {
    await renderApp({ route: '/store' })
    fireEvent.click(screen.getByText('أداة جاهزة'))
    expect(await screen.findByRole('button', { name: 'إضافة الأداة' })).toBeTruthy()
    expect(currentPath()).toBe('/store/ready')
  })

  it('يضيف الأداة ويحفظها، ثم يزيلها', async () => {
    await renderApp({ route: '/store/ready' })
    clickButton('إضافة الأداة')
    expect(await screen.findByRole('button', { name: 'إزالة الأداة' })).toBeTruthy()
    expect(readSaved('enabledTools')).toEqual(['ready'])

    clickButton('إزالة الأداة')
    expect(await screen.findByRole('button', { name: 'إضافة الأداة' })).toBeTruthy()
    expect(readSaved('enabledTools')).toEqual([])
  })

  it('إزالة الأداة لا تمس بياناتها', async () => {
    save('ready-data', ['عنصر'])
    await renderApp({ route: '/store/ready', tools: ['ready'] })
    clickButton('إزالة الأداة')
    expect(await screen.findByRole('button', { name: 'إضافة الأداة' })).toBeTruthy()
    expect(readSaved('ready-data')).toEqual(['عنصر'])
  })

  it('صفحة الأداة تعرض شرحها المبسط', async () => {
    await renderApp({ route: '/store/ready' })
    expect(screen.getByText('شرح مبسط للأداة الجاهزة')).toBeTruthy()
  })

  it('الأداة غير الموجودة تعيد إلى المتجر', async () => {
    await renderApp({ route: '/store/nothing' })
    expect(await screen.findByRole('heading', { name: 'المتجر' })).toBeTruthy()
  })

  it('الشريط السفلي ظاهر في المتجر أيضاً', async () => {
    await renderApp({ route: '/store' })
    expect(bottomBar().querySelectorAll('button')).toHaveLength(3)
  })
})

describe('صفحة الأداة والشريط السفلي', () => {
  it('الأداة غير المضافة تعيد إلى الرئيسية', async () => {
    await renderApp({ route: '/tool/ready' })
    await waitFor(() => expect(currentPath()).toBe('/'))
  })

  it('المسار غير المعروف يعيد إلى الرئيسية', async () => {
    await renderApp({ route: '/nowhere' })
    await waitFor(() => expect(currentPath()).toBe('/'))
  })

  it('يعرض الأداة المضافة والشريط السفلي', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(screen.getByRole('heading', { name: 'أداة جاهزة' })).toBeTruthy()
    expect(bottomBar().querySelectorAll('button')).toHaveLength(5)
  })

  it.each(['/', '/store'])('خارج الأدوات (%s): أدواتي ومساعد والمتجر فقط', async (route) => {
    await renderApp({ route, tools: ['ready'] })
    const names = [...bottomBar().querySelectorAll('button')].map((item) => item.textContent)
    expect(names).toEqual(['أدواتي', 'مساعد', 'المتجر'])
  })

  it('سطر الكتابة يبدأ عنصراً جديداً في الأداة', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    clickButton('عنصر جديد')
    expect(await screen.findByText('عدد الإضافات: 1')).toBeTruthy()
  })

  it('سطر الكتابة في صفحة الأداة نفسها فقط، وللأداة التي تعرّفه', async () => {
    const { unmount } = await renderApp({ route: '/tool/ready/settings', tools: ['ready'] })
    expect(screen.queryByRole('button', { name: 'عنصر جديد' })).toBeNull()
    unmount()
    await renderApp({ route: '/tool/soon', tools: ['soon'] })
    expect(document.querySelector('.write-line').childElementCount).toBe(0)
  })

  it('مساعد في المنتصف، ويخبر أنه لم يجهز بعد', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(bottomBar().querySelectorAll('button')[2].getAttribute('aria-label')).toBe('مساعد')
    clickButton('مساعد')
    expect((await screen.findByRole('status')).textContent).toContain('ليس جاهزاً بعد')
  })

  it('زر إعدادات الأداة يفتحها، وضغطه مرة أخرى يعيد إلى الأداة', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    clickButton('ضبط أداة جاهزة')
    expect(await screen.findByText('محتوى إعدادات الأداة')).toBeTruthy()
    clickButton('ضبط أداة جاهزة')
    expect(await screen.findByText('عدد الإضافات: 0')).toBeTruthy()
  })

  it('زر الإحصائيات يفتح إحصائيات الأداة', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    clickButton('تقرير أداة جاهزة')
    expect(await screen.findByText('محتوى إحصائيات الأداة')).toBeTruthy()
  })

  it('عند الخروج من الأداة ينزل ضبط وتقرير ولا يُضغطان، ثم يختفيان', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    expect(bottomBar().classList.contains('has-tool')).toBe(true)
    clickButton('المتجر')
    await waitFor(() => expect(bottomBar().classList.contains('has-tool')).toBe(false))
    const leaving = [...bottomBar().querySelectorAll('.is-sinking')]
    expect(leaving).toHaveLength(2)
    for (const item of leaving) expect(item.hasAttribute('inert')).toBe(true)
    // jsdom دون AnimationEvent، فيستمع React إلى الاسم القديم للحدث
    for (const name of ['animationend', 'webkitAnimationEnd']) fireEvent(leaving[0], new Event(name, { bubbles: true }))
    expect(bottomBar().querySelectorAll('button')).toHaveLength(3)
  })

  it('عنوان الضبط والتقرير يوضح لأي أداة', async () => {
    await renderApp({ route: '/tool/ready', tools: ['ready'] })
    clickButton('ضبط أداة جاهزة')
    expect(await screen.findByRole('heading', { name: 'ضبط إعدادات أداة جاهزة' })).toBeTruthy()
    clickButton('تقرير أداة جاهزة')
    expect(await screen.findByRole('heading', { name: 'تقرير الاستخدام اليومي' })).toBeTruthy()
  })

  it('زر المتجر يفتح المتجر', async () => {
    await renderApp({ tools: ['ready'] })
    clickButton('المتجر')
    expect(await screen.findByRole('heading', { name: 'المتجر' })).toBeTruthy()
  })
})

describe('أدواتي والتقرير', () => {
  const dock = () => document.getElementById('tools-dock')
  const inDock = (name) => within(dock()).getByRole('button', { name, hidden: true })
  const isOpen = () => dock().classList.contains('is-open')

  it('سهم «أدواتي» يفتح العمود ويغلقه، وEscape والضغط خارجه يغلقانه', async () => {
    await renderApp({ tools: ['ready'] })
    expect(isOpen()).toBe(false)
    expect(dock().inert || dock().hasAttribute('inert')).toBe(true)
    clickButton('فتح الأدوات')
    expect(isOpen()).toBe(true)
    clickButton('إغلاق الأدوات')
    expect(isOpen()).toBe(false)
    clickButton('فتح الأدوات')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(isOpen()).toBe(false)
    clickButton('فتح الأدوات')
    fireEvent.pointerDown(document.querySelector('.app-main'))
    expect(isOpen()).toBe(false)
  })

  it('الضغط على أداة في العمود يفتحها ويغلقه', async () => {
    await renderApp({ tools: ['ready'] })
    clickButton('فتح الأدوات')
    fireEvent.click(inDock('أداة جاهزة'))
    expect(await screen.findByText('عدد الإضافات: 0')).toBeTruthy()
    expect(currentPath()).toBe('/tool/ready')
    expect(isOpen()).toBe(false)
    expect(inDock('أداة جاهزة').getAttribute('aria-current')).toBe('page')
  })

  it('دون أدوات يعرض العمود رسالة وزراً إلى المتجر', async () => {
    await renderApp()
    clickButton('فتح الأدوات')
    expect(screen.getByText('لم تضف أي أداة بعد')).toBeTruthy()
    clickButton('افتح المتجر')
    expect(await screen.findByRole('heading', { name: 'المتجر' })).toBeTruthy()
  })

  it('Shift مع السهم يغيّر الترتيب ويحفظه', async () => {
    await renderApp({ tools: ['ready', 'soon'] })
    clickButton('فتح الأدوات')
    fireEvent.keyDown(inDock('أداة جاهزة'), { key: 'ArrowLeft', shiftKey: true })
    expect(readSaved('enabledTools')).toEqual(['soon', 'ready'])
  })

  it.each([
    ['ضبط أداة غير جاهزة', '/tool/soon/settings'],
    ['تقرير أداة غير جاهزة', '/tool/soon/stats'],
  ])('الأداة التي ليس فيها «%s» تعرض غير متوفر', async (name, path) => {
    await renderApp({ route: '/tool/soon', tools: ['soon'] })
    clickButton(name)
    expect(await screen.findByText('ليست جاهزة بعد')).toBeTruthy()
    expect(screen.getByText('نجهّزها لك، وتصل قريباً.')).toBeTruthy()
    expect(currentPath()).toBe(path)
  })

  it('صفحة «تقرير اليوم» تعرض ما أُنجز اليوم من كل المهام', async () => {
    save('tool:tasks', { items: [{ id: 'a', text: 'مهمة منجزة', day: null, setAt: 1, createdAt: 1, doneAt: Date.now() }] })
    await renderApp({ route: '/stats', tools: ['ready'] })
    expect(await screen.findByRole('heading', { name: 'تقرير اليوم' })).toBeTruthy()
    expect(screen.getByText('مهمة منجزة')).toBeTruthy()
  })

  it('الرئيسية تعرض ما يخص اليوم فقط', async () => {
    await renderApp({ tools: ['ready', 'soon'] })
    expect(screen.getByText('ملخص الأداة الجاهزة')).toBeTruthy()
    expect(screen.queryByText('ملخص لا يخص اليوم')).toBeNull()
  })
})

describe('الدليل التعريفي', () => {
  it('يظهر أول مرة، وزر التخطي يخفيه ويحفظ ذلك', async () => {
    await renderApp({ settings: { tourSeen: false } })
    clickButton('تخطي')
    expect(screen.queryByRole('button', { name: 'تخطي' })).toBeNull()
    expect(readSaved('settings').tourSeen).toBe(true)
  })

  it('لا يظهر بعد مشاهدته', async () => {
    await renderApp()
    expect(screen.queryByRole('button', { name: 'تخطي' })).toBeNull()
  })

  it('يتنقل بين الخطوات حتى زر «ابدأ»', async () => {
    await renderApp({ settings: { tourSeen: false } })
    const firstTitle = screen.getByRole('heading', { level: 2 }).textContent
    clickButton('التالي')
    expect(screen.getByRole('heading', { level: 2 }).textContent).not.toBe(firstTitle)
    clickButton('السابق')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(firstTitle)

    while (screen.queryByRole('button', { name: 'التالي' })) clickButton('التالي')
    clickButton('ابدأ')
    expect(screen.queryByRole('button', { name: 'تخطي' })).toBeNull()
    expect(readSaved('settings').tourSeen).toBe(true)
  })
})

describe('الإعدادات العامة', () => {
  const sections = [
    'ملفي',
    'المظهر',
    'الصوت والإشعارات',
    'الدعم',
    'جولة سريعة',
    'ثبّت التطبيق',
    'عن ساعد',
  ]

  it('الترس في الرئيسية يفتح القائمة بكل أقسامها', async () => {
    await renderApp()
    clickButton('الإعدادات')
    expect(await screen.findByRole('heading', { name: 'الإعدادات' })).toBeTruthy()
    for (const name of sections) expect(screen.getByRole('button', { name })).toBeTruthy()
  })

  it('الرجوع: من الصفحة الداخلية إلى القائمة ثم إلى التطبيق', async () => {
    await renderApp()
    clickButton('الإعدادات')
    fireEvent.click(await screen.findByRole('button', { name: 'الدعم' }))
    expect(await screen.findByRole('heading', { name: 'الدعم' })).toBeTruthy()

    clickButton('رجوع')
    expect(await screen.findByRole('heading', { name: 'الإعدادات' })).toBeTruthy()

    clickButton('رجوع')
    expect(await screen.findByRole('heading', { name: 'أهلاً بك' })).toBeTruthy()
  })

  it('«دليل تعريفي» يفتح الدليل', async () => {
    await renderApp()
    clickButton('الإعدادات')
    fireEvent.click(await screen.findByRole('button', { name: 'جولة سريعة' }))
    expect(screen.getByRole('button', { name: 'تخطي' })).toBeTruthy()
  })

  it('يخفي «تثبيت التطبيق» بعد تثبيته', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query.includes('display-mode'),
      addEventListener() {},
      removeEventListener() {},
    }))
    await renderApp()
    clickButton('الإعدادات')
    await screen.findByRole('heading', { name: 'الإعدادات' })
    expect(screen.queryByRole('button', { name: 'ثبّت التطبيق' })).toBeNull()
  })
})

import { useEffect, useRef, useState } from 'react'
import { tools } from '../tools/registry.js'
import { JOBS } from '../tools/starters.js'
import BrandName from './BrandName.jsx'
import { ArrowUpIcon, DayIcon, GearIcon, HandIcon, MineIcon, PlusIcon, ShopIcon, SidebarIcon, TallyIcon, TuneIcon } from './Icons.jsx'
import Logo from './Logo.jsx'
import { useIsLaptop } from '../core/viewport.js'

// الدليل التعريفي: شاشات متتالية، في كل منها جهاز يعرض نسخة مبسطة من التطبيق ويد تشير إلى المكان المقصود.
// المواضع x وy نسبة مئوية داخل الشاشة. وon الزر المضاء في الشريط السفلي أو العمود.
const STEPS = [
  {
    screen: 'empty',
    hand: { x: 40, y: 26 },
    title: 'أضف أدواتك',
    text: 'اختر شغلك، ونقترح لك أدوات تناسبه.',
  },
  {
    screen: 'store',
    on: 'store',
    hand: { x: 60, y: 27 },
    title: 'المتجر',
    text: 'اضغط أي أداة، ثم أضفها إلى أدواتك.',
  },
  {
    screen: 'home',
    hand: { x: 70, y: 95 },
    title: 'كل أدواتك هنا',
    text: 'اضغط السهم، فيرتفع عمود أدواتك.',
  },
  {
    screen: 'dock',
    hand: { x: 70, y: 33 },
    drag: true,
    title: 'رتّب أدواتك',
    text: 'اضغط مطولاً على أداة واسحبها.',
  },
  {
    screen: 'tool',
    hand: { x: 60, y: 83 },
    title: 'اكتب بسرعة',
    text: 'اضغط هذا السطر أسفل الأداة وابدأ الكتابة.',
  },
  {
    screen: 'tool',
    on: 'settings',
    hand: { x: 70, y: 95 },
    title: 'ضبط وتقرير',
    text: '«ضبط» يغيّر خيارات الأداة، و«تقرير» يعرض ما أنجزته.',
  },
  {
    screen: 'home',
    hand: { x: 11, y: 14 },
    title: 'إعدادات التطبيق',
    text: 'من الترس أعلى الرئيسية: المظهر والقفل والدعم.',
  },
]

// دليل مبدئي للابتوب، ويُراجع مع دليل الجوال قبل النشر في المتاجر
const LAPTOP_STEPS = [
  {
    screen: 'empty',
    hand: { x: 36, y: 23 },
    title: 'أضف أدواتك',
    text: 'اختر شغلك، ونقترح لك أدوات تناسبه.',
  },
  {
    screen: 'store',
    on: 'store',
    hand: { x: 58, y: 28 },
    title: 'المتجر',
    text: 'اضغط أي أداة، ثم أضفها إلى أدواتك.',
  },
  {
    screen: 'home',
    hand: { x: 86, y: 50 },
    title: 'كل أدواتك هنا',
    text: 'في العمود على اليمين، وتفتح أي أداة بضغطة.',
  },
  {
    screen: 'tools',
    on: 'tools',
    hand: { x: 62, y: 27 },
    drag: true,
    title: 'رتّب أدواتك',
    text: 'من صفحة «أدواتي»: اضغط مطولاً على أداة واسحبها.',
  },
  {
    screen: 'tool',
    hand: { x: 9, y: 9 },
    title: 'ضبط وتقرير',
    text: '«ضبط» يغيّر خيارات الأداة، و«تقرير» يعرض ما أنجزته.',
  },
  {
    screen: 'home',
    hand: { x: 88, y: 94 },
    title: 'إعدادات التطبيق',
    text: 'المظهر والقفل والدعم، تجدها كلها هنا.',
  },
  {
    screen: 'home',
    hand: { x: 96, y: 6 },
    title: 'مساحة أوسع',
    text: 'هذا الزر يغلق العمود ويفتحه.',
  },
]

const GRID_TOOLS = tools.slice(0, 9)
const LIST_TOOLS = tools.slice(0, 4)

const MockLine = ({ short }) => <span className={`mock-line${short ? ' is-short' : ''}`} />

// gear: ترس الإعدادات في سطر العنوان، في الجوال فقط
function MockContent({ screen, drag, gear }) {
  if (screen === 'store') {
    return (
      <>
        <span className="mock-title">المتجر</span>
        {LIST_TOOLS.map((tool) => (
          <span className="mock-row" key={tool.id}>
            <tool.Icon size={18} />
            <MockLine short />
          </span>
        ))}
      </>
    )
  }
  if (screen === 'tools') {
    return (
      <>
        <span className="mock-title">أدواتي</span>
        <span className="mock-tools">
          {GRID_TOOLS.map((tool, index) => (
            <span key={tool.id} className={drag && index < 2 ? `is-swap-${'ab'[index]}` : undefined}>
              <tool.Icon size={24} />
            </span>
          ))}
        </span>
      </>
    )
  }
  if (screen === 'empty') {
    return (
      <>
        <span className="mock-title">أهلاً بك{gear}</span>
        {JOBS.map((job) => <span className="mock-job" key={job.id}>{job.label}</span>)}
      </>
    )
  }
  return (
    <>
      <span className="mock-title">{screen === 'tool' ? tools[0]?.name : 'اليوم'}{screen !== 'tool' && gear}</span>
      {[0, 1, 2].map((row) => (
        <span className="mock-row" key={row}>
          <span className="mock-box" />
          <MockLine short={row === 1} />
        </span>
      ))}
    </>
  )
}

function MockPhone({ screen, drag, on }) {
  // خارج الأداة يقترب السهم والمتجر من الوسط، كما في الشريط السفلي
  const inTool = screen === 'tool'
  return (
    <>
      <div className="mock-top">
        <BrandName />
      </div>
      <div className="mock-page"><MockContent screen={screen} drag={drag} gear={<GearIcon size={16} active />} /></div>
      {screen === 'dock' && (
        <div className="mock-dock">
          {GRID_TOOLS.slice(0, 7).map((tool, index) => (
            <span key={tool.id} className={index < 2 ? `is-swap-${'ab'[index]}` : undefined}><tool.Icon size={22} /></span>
          ))}
        </div>
      )}
      <div className="mock-foot">
        {screen === 'tool' && <div className="mock-write">{tools[0]?.addLabel}<PlusIcon size={13} /></div>}
        <div className="mock-bar">
          {!inTool && <span />}
          <span className={`mock-arrow${screen === 'dock' ? ' is-open' : ''}`}><ArrowUpIcon size={16} /></span>
          {inTool && <TuneIcon size={16} active={on === 'settings'} />}
          <Logo size={18} />
          {inTool && <TallyIcon size={16} />}
          <ShopIcon size={16} active={on === 'store'} />
        </div>
      </div>
    </>
  )
}

function MockLaptop({ screen, drag, on }) {
  return (
    <>
      <div className="mock-side">
        <BrandName />
        <span className="mock-side-row"><DayIcon size={13} active={screen === 'home'} />اليوم</span>
        <span className="mock-side-row"><MineIcon size={13} active={on === 'tools'} />أدواتي</span>
        {screen !== 'empty' && LIST_TOOLS.map((tool) => <span className="mock-side-row" key={tool.id}><tool.Icon size={13} />{tool.name}</span>)}
        <span className="mock-side-row"><TuneIcon size={13} />الإعدادات</span>
      </div>
      <span className="mock-toggle"><SidebarIcon size={14} /></span>
      <div className="mock-main mock-page">
        {screen === 'tool' && <span className="mock-actions"><span>ضبط</span><span>تقرير</span></span>}
        <MockContent screen={screen} drag={drag} />
      </div>
    </>
  )
}

export default function Tour({ onClose }) {
  const [index, setIndex] = useState(0)
  const nextButton = useRef(null)
  const isLaptop = useIsLaptop()
  const steps = isLaptop ? LAPTOP_STEPS : STEPS
  const step = steps[index]
  const isLast = index === steps.length - 1

  useEffect(() => {
    nextButton.current?.focus()
  }, [index])

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const position = { '--x': `${step.hand.x}%`, '--y': `${step.hand.y}%` }

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="tour-top">
        <button type="button" className="text-button pressable" onClick={onClose}>
          تخطي
        </button>
      </div>

      <div className={`tour-stage${isLaptop ? ' is-laptop' : ''}`}>
        <div className={`tour-phone${isLaptop ? ' is-laptop' : ''}`} aria-hidden="true">
          <div className={`tour-screen${step.screen === 'dock' ? ' is-dock' : ''}`} key={index}>
            {isLaptop ? <MockLaptop {...step} /> : <MockPhone {...step} />}
            <span className="tour-ripple" style={position} />
            <span className={`tour-hand${step.drag ? ' is-drag' : ''}`} style={position}>
              <HandIcon />
            </span>
          </div>
        </div>

        <h2 className="tour-title" id="tour-title">
          {step.title}
        </h2>
        <p className="tour-text" aria-live="polite">
          {step.text}
        </p>

        <div className="tour-dots" aria-label={`الخطوة ${index + 1} من ${steps.length}`} role="img">
          {steps.map((item, dot) => (
            <span key={item.title} className={dot === index ? 'is-current' : ''} />
          ))}
        </div>

        <div className="tour-actions">
          {index > 0 && (
            <button type="button" className="tour-prev pressable" onClick={() => setIndex(index - 1)}>
              السابق
            </button>
          )}
          <button
            ref={nextButton}
            type="button"
            className="tour-next pressable"
            onClick={() => (isLast ? onClose() : setIndex(index + 1))}
          >
            {isLast ? 'ابدأ' : 'التالي'}
          </button>
        </div>
      </div>
    </div>
  )
}

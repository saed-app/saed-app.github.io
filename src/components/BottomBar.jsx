import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useActiveTool, useToolPages } from '../core/navigation.js'
import { ArrowUpIcon, ShopIcon, TuneIcon, TallyIcon } from './Icons.jsx'
import Logo from './Logo.jsx'
import { showToast } from './Toast.jsx'
import ToolsDock from './ToolsDock.jsx'

export const MUSAID_SOON = '«مساعد» ليس جاهزاً بعد، نجهّزه لك.'

// الشريط السفلي في الجوال والتابلت. من اليمين إلى اليسار: سهم أدواتي، ضبط، مساعد، تقرير، المتجر.
// خارج الأدوات: أدواتي ومساعد والمتجر متقاربة في الوسط. وعند فتح أداة يبتعد الطرفان، ويصعد ضبطها وتقريرها من تحت
export default function BottomBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const tool = useActiveTool()
  const { current, open } = useToolPages(tool)
  // زرا الأداة التي أُغلقت الآن: يبقيان حتى ينتهي نزولهما، ولا يُضغطان
  const [lastTool, setLastTool] = useState(tool)
  if (tool && tool !== lastTool) setLastTool(tool)
  const pair = tool ?? lastTool
  const pairState = tool ? { motion: 'is-rising' } : { motion: 'is-sinking', inert: true, onAnimationEnd: (event) => event.animationName !== 'bar-rise' && setLastTool(null) }
  const [dockOpen, setDockOpen] = useState(false)

  // يُغلق العمود عند الانتقال إلى أي صفحة
  useEffect(() => setDockOpen(false), [pathname])

  // الضغط على أي مكان خارج العمود يغلقه ويعيد السهم، وكذلك زر Escape
  useEffect(() => {
    if (!dockOpen) return undefined
    function handlePointer(event) {
      if (!event.target.closest?.('#tools-dock, .bar-arrow')) setDockOpen(false)
    }
    function handleKey(event) {
      if (event.key === 'Escape') setDockOpen(false)
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [dockOpen])

  function go(path) {
    if (pathname !== path) navigate(path)
  }

  function selectTool(id) {
    setDockOpen(false)
    navigate(`/tool/${id}`, { replace: pathname.startsWith('/tool/') })
  }

  return (
    <>
      <ToolsDock open={dockOpen} activeId={tool?.id} onSelect={selectTool} onOpenStore={() => navigate('/store')} inTool={Boolean(tool)} />
      <nav className={`bottom-bar${tool ? ' has-tool' : ''}`} aria-label="الشريط السفلي">
        <button
          type="button"
          className={`bar-button bar-arrow${dockOpen ? ' is-open' : ''}`}
          aria-expanded={dockOpen}
          aria-controls="tools-dock"
          aria-label={dockOpen ? 'إغلاق الأدوات' : 'فتح الأدوات'}
          onClick={() => setDockOpen((value) => !value)}
        >
          <ArrowUpIcon size={26} />
          <span>أدواتي</span>
        </button>
        {pair ? (
          <BarButton {...pairState} word="ضبط" label={`ضبط ${pair.name}`} Icon={TuneIcon} on={current === 'settings'} onClick={() => open('settings')} />
        ) : (
          <span aria-hidden="true" />
        )}
        <BarButton word="مساعد" Icon={MusaidIcon} onClick={() => showToast(MUSAID_SOON)} />
        {pair ? (
          <BarButton {...pairState} word="تقرير" label={`تقرير ${pair.name}`} Icon={TallyIcon} on={current === 'stats'} onClick={() => open('stats')} />
        ) : (
          <span aria-hidden="true" />
        )}
        <BarButton motion="bar-store" word="المتجر" Icon={ShopIcon} on={pathname.startsWith('/store')} onClick={() => go('/store')} />
      </nav>
    </>
  )
}

// رسم الشعار فيه فراغ حول الحلقة، فيُكبَّر ليساوي بقية الأيقونات دون أن يغيّر ارتفاع الزر
function MusaidIcon({ size }) {
  return (
    <span className="bar-logo" style={{ height: size }}>
      <Logo size={size + 8} />
    </span>
  )
}

function BarButton({ word, label = word, Icon, on = false, motion = '', ...props }) {
  return (
    <button type="button" className={`bar-button pressable ${motion}`} aria-label={label} aria-current={on ? 'page' : undefined} {...props}>
      <Icon size={26} active={on} />
      <span>{word}</span>
    </button>
  )
}

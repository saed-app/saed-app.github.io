import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useActiveTool, useToolPages } from '../core/navigation.js'
import { ArrowUpIcon, ShopIcon, TuneIcon, TallyIcon } from './Icons.jsx'
import Logo from './Logo.jsx'
import { showToast } from './Toast.jsx'
import ToolsDock from './ToolsDock.jsx'

export const MUSAID_SOON = '«مساعد» ليس جاهزاً بعد، نجهّزه لك.'

// الشريط السفلي في الجوال والتابلت: خمسة أزرار ثابتة في كل الصفحات. من اليمين إلى اليسار:
// سهم أدواتي، ضبط، مساعد، تقرير، المتجر. وضبط وتقرير للأداة المفتوحة، وفي بقية الصفحات للتطبيق كله واليوم كله.
export default function BottomBar({ onOpenSettings }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const tool = useActiveTool()
  const { current, open } = useToolPages(tool)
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
      <ToolsDock open={dockOpen} activeId={tool?.id} onSelect={selectTool} onOpenStore={() => navigate('/store')} />
      <nav className="bottom-bar" aria-label="الشريط السفلي">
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
        <BarButton
          word="ضبط"
          label={tool ? `ضبط ${tool.name}` : 'ضبط ساعد'}
          Icon={TuneIcon}
          on={current === 'settings'}
          onClick={() => (tool ? open('settings') : onOpenSettings())}
        />
        <BarButton word="مساعد" Icon={MusaidIcon} onClick={() => showToast(MUSAID_SOON)} />
        <BarButton
          word="تقرير"
          label={tool ? `تقرير ${tool.name}` : 'تقرير اليوم'}
          Icon={TallyIcon}
          on={current === 'stats' || pathname === '/stats'}
          onClick={() => (tool ? open('stats') : go('/stats'))}
        />
        <BarButton word="المتجر" Icon={ShopIcon} on={pathname.startsWith('/store')} onClick={() => go('/store')} />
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

function BarButton({ word, label = word, Icon, on = false, onClick }) {
  return (
    <button type="button" className="bar-button pressable" aria-label={label} aria-current={on ? 'page' : undefined} onClick={onClick}>
      <Icon size={26} active={on} />
      <span>{word}</span>
    </button>
  )
}

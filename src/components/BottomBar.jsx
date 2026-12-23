import { useLocation, useNavigate } from 'react-router-dom'
import { useActiveTool, useToolPages } from '../core/navigation.js'
import { MineIcon, ShopIcon, TuneIcon, TallyIcon } from './Icons.jsx'
import Logo from './Logo.jsx'
import { showToast } from './Toast.jsx'

export const MUSAID_SOON = '«مساعد» ليس جاهزاً بعد، نجهّزه لك.'

// الشريط السفلي في الجوال والتابلت: خمسة أزرار ثابتة في كل الصفحات. من اليمين إلى اليسار:
// أدواتي، ضبط، مساعد، حصيلة، المتجر. وضبط وحصيلة للأداة المفتوحة، وفي بقية الصفحات للتطبيق كله واليوم كله.
export default function BottomBar({ onOpenSettings }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const tool = useActiveTool()
  const { current, open } = useToolPages(tool)

  function go(path) {
    if (pathname !== path) navigate(path)
  }

  const start = [
    { word: 'أدواتي', Icon: MineIcon, on: pathname === '/tools' || Boolean(tool && !current), onClick: () => go('/tools') },
    {
      word: 'ضبط',
      label: tool ? `ضبط ${tool.name}` : 'ضبط ساعد',
      Icon: TuneIcon,
      on: current === 'settings',
      onClick: () => (tool ? open('settings') : onOpenSettings()),
    },
  ]
  const end = [
    {
      word: 'حصيلة',
      label: tool ? `حصيلة ${tool.name}` : 'حصيلة اليوم',
      Icon: TallyIcon,
      on: current === 'stats' || pathname === '/stats',
      onClick: () => (tool ? open('stats') : go('/stats')),
    },
    { word: 'المتجر', Icon: ShopIcon, on: pathname.startsWith('/store'), onClick: () => go('/store') },
  ]

  return (
    <nav className="bottom-bar" aria-label="الشريط السفلي">
      {start.map((item) => (
        <BarButton key={item.word} {...item} />
      ))}
      <button type="button" className="bar-button bar-musaid pressable" aria-label="مساعد" onClick={() => showToast(MUSAID_SOON)}>
        <Logo size={28} />
      </button>
      {end.map((item) => (
        <BarButton key={item.word} {...item} />
      ))}
    </nav>
  )
}

function BarButton({ word, label = word, Icon, on, onClick }) {
  return (
    <button type="button" className="bar-button pressable" aria-label={label} aria-current={on ? 'page' : undefined} onClick={onClick}>
      <Icon size={24} active={on} />
      <span>{word}</span>
    </button>
  )
}

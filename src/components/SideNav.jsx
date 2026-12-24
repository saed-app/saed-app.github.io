import { useLocation, useNavigate } from 'react-router-dom'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { useActiveTool } from '../core/navigation.js'
import { MUSAID_SOON } from './BottomBar.jsx'
import BrandName from './BrandName.jsx'
import { CloseIcon, DayIcon, MineIcon, PlusIcon, TallyIcon, TuneIcon } from './Icons.jsx'
import Logo from './Logo.jsx'
import { useRemoveTool } from './RemoveTool.jsx'
import { showToast } from './Toast.jsx'
import ToolTile from './ToolTile.jsx'

// عمود اللابتوب: كل الأماكن وكل الأدوات بضغطة واحدة، بدل الشريط السفلي
export default function SideNav({ settingsOpen, onOpenSettings, inert }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { enabledTools } = useEnabledTools()
  const active = useActiveTool()
  const remove = useRemoveTool()

  // وأنت داخل الإعدادات لا يُعلَّم أي مكان آخر
  const here = (on) => (on && !settingsOpen ? 'page' : undefined)

  return (
    <aside className="side-nav" aria-label="القائمة" inert={inert}>
      <div className="side-head">
        <BrandName />
      </div>
      <nav className="side-places" aria-label="الصفحات">
        <button type="button" className="side-link" aria-current={here(pathname === '/')} onClick={() => navigate('/')}>
          <DayIcon size={22} active={pathname === '/'} />
          اليوم
        </button>
        <button type="button" className="side-link" onClick={() => showToast(MUSAID_SOON)}>
          <Logo size={22} />
          مساعد
        </button>
        <button type="button" className="side-link" aria-current={here(pathname === '/stats')} onClick={() => navigate('/stats')}>
          <TallyIcon size={22} active={pathname === '/stats'} />
          تقرير اليوم
        </button>
        <button type="button" className="side-link" aria-current={here(pathname === '/tools')} onClick={() => navigate('/tools')}>
          <MineIcon size={22} active={pathname === '/tools'} />
          أدواتي
        </button>
      </nav>
      <nav className="side-tools" aria-label="أدواتك">
        {enabledTools.map((tool) => (
          <div className="side-tool" key={tool.id}>
            <button type="button" className="side-link" aria-current={here(active?.id === tool.id)} onClick={() => navigate(`/tool/${tool.id}`)}>
              <ToolTile tool={tool} size="small" />
              {tool.name}
            </button>
            {/* تظهر عند المرور بالفأرة أو الوصول إليها من لوحة المفاتيح */}
            <button type="button" className="side-remove" aria-label={`إزالة ${tool.name}`} title="إزالة الأداة" onClick={() => remove(tool)}>
              <CloseIcon size={18} />
            </button>
          </div>
        ))}
        <button type="button" className="side-link" aria-current={here(pathname.startsWith('/store'))} onClick={() => navigate('/store')}>
          <PlusIcon size={22} />
          أضف أداة
        </button>
      </nav>
      <div className="side-foot">
        <button type="button" className="side-link" aria-current={settingsOpen ? 'page' : undefined} onClick={onOpenSettings}>
          <TuneIcon size={22} active={settingsOpen} />
          الإعدادات
        </button>
      </div>
    </aside>
  )
}

import { useEnabledTools } from '../core/enabledTools.jsx'
import ToolsGrid from './ToolsGrid.jsx'

// عمود الأدوات على يمين الجوال والتابلت: يفتحه السهم فوق الصفحة دون أن يحرّكها، ثم يصعد السهم إلى أعلاه
export default function ToolsDock({ open, activeId, onSelect, onOpenStore }) {
  const { enabledTools } = useEnabledTools()

  return (
    <div id="tools-dock" className={`tools-dock${open ? ' is-open' : ''}`} inert={!open} role="dialog" aria-label="أدواتي">
      {enabledTools.length === 0 ? (
        <div className="tools-dock-empty">
          <p>لم تضف أي أداة بعد</p>
          <button type="button" className="store-action pressable" onClick={onOpenStore}>
            افتح المتجر
          </button>
        </div>
      ) : (
        <ToolsGrid dock activeId={activeId} onSelect={onSelect} />
      )}
    </div>
  )
}

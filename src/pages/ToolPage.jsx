import { Navigate, useParams } from 'react-router-dom'
import ComingSoon from '../components/ComingSoon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ToolActions from '../components/ToolActions.jsx'
import { ToolSettingsPanel } from '../components/ToolSettings.jsx'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { getTool } from '../tools/registry.js'
import { useIsLaptop } from '../core/viewport.js'

// ما يظهر عند فتح صفحة إعدادات أو إحصائيات غير متوفرة بعد
const UNAVAILABLE = { title: 'ليست جاهزة بعد', text: 'نجهّزها لك، وتصل قريباً.' }

function useOpenTool() {
  const { toolId } = useParams()
  const { isEnabled } = useEnabledTools()
  const tool = getTool(toolId)
  return tool && isEnabled(toolId) ? tool : null
}

// تعرض صفحة أي أداة من السجل المركزي
export default function ToolPage() {
  const tool = useOpenTool()
  const isLaptop = useIsLaptop()
  if (!tool) return <Navigate to="/" replace />

  return (
    <div className={`page${tool.wide ? ' is-wide' : ''}`}>
      <PageHeader title={tool.name} tool={tool} action={isLaptop ? <ToolActions tool={tool} /> : undefined} />
      <tool.Page key={tool.id} />
    </div>
  )
}

// ضبط الأداة: يُفتح من الشريط السفلي، وعلى اللابتوب من عنوان الأداة
export function ToolSettingsPage() {
  const tool = useOpenTool()
  const isLaptop = useIsLaptop()
  if (!tool) return <Navigate to="/" replace />

  return (
    <div className="page">
      <PageHeader title={tool.settingsTitle ?? `ضبط إعدادات ${tool.name}`} inner action={isLaptop ? <ToolActions tool={tool} /> : undefined} />
      {tool.Settings ? <ToolSettingsPanel tool={tool}><tool.Settings /></ToolSettingsPanel> : <ComingSoon {...UNAVAILABLE} />}
    </div>
  )
}

// تقرير الأداة: إحصائياتها وتتبع الإنجاز
export function ToolStatsPage() {
  const tool = useOpenTool()
  const isLaptop = useIsLaptop()
  if (!tool) return <Navigate to="/" replace />

  return (
    <div className="page">
      <PageHeader
        title={tool.statsTitle ?? `تقرير ${tool.name}`}
        inner
        action={isLaptop ? <ToolActions tool={tool} /> : undefined}
      />
      {tool.Stats ? <tool.Stats /> : <ComingSoon {...UNAVAILABLE} />}
    </div>
  )
}

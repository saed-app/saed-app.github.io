import { Navigate, useParams } from 'react-router-dom'
import ComingSoon from '../components/ComingSoon.jsx'
import Headline from '../components/Headline.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { ProfileScope, ProfileSettings, ProfileTabs } from '../components/Profiles.jsx'
import { RemoveToolButton } from '../components/RemoveTool.jsx'
import ToolActions from '../components/ToolActions.jsx'
import { ToolSettingsPanel } from '../components/ToolSettings.jsx'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { titleOf, useProfiles } from '../core/profiles.js'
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

// محتوى الصفحة في الوضع المفتوح من الأداة، وفوقه أسماء الأوضاع. والتنقل بينها يبدأ الصفحة من جديد
function InProfile({ tool, children }) {
  const { ready, active } = useProfiles(tool.id)
  if (!ready) return null
  return (
    <>
      <ProfileTabs tool={tool} />
      <ProfileScope key={active.id ?? 'main'} tool={tool} profile={active.id}>{children}</ProfileScope>
    </>
  )
}

// على اللابتوب: الأداة التي لا تملأ العرض بنفسها يظهر تقريرها بجانبها. وعلى الجوال الأداة وحدها
function BesideReport({ tool }) {
  const isLaptop = useIsLaptop()
  if (!isLaptop || tool.wide || !tool.Stats) return <tool.Page />
  const title = tool.statsTitle ?? `تقرير ${tool.name}`
  return (
    <div className="with-side has-report">
      <div><tool.Page /></div>
      <section className="side-column" aria-label={title}>
        <h2>{title}</h2>
        <tool.Stats />
      </section>
    </div>
  )
}

function SettingsOf({ tool }) {
  const { profiles, active } = useProfiles(tool.id)
  return tool.Settings ? <ToolSettingsPanel title={titleOf(tool, profiles, active)}><tool.Settings /></ToolSettingsPanel> : <ComingSoon {...UNAVAILABLE} />
}

// تعرض صفحة أي أداة من السجل المركزي
export default function ToolPage() {
  const tool = useOpenTool()
  const isLaptop = useIsLaptop()
  if (!tool) return <Navigate to="/" replace />

  return (
    <div className="page is-wide">
      <PageHeader title={tool.name} tool={tool} action={isLaptop ? <ToolActions tool={tool} /> : undefined}>
        <Headline key={tool.id} tool={tool} />
      </PageHeader>
      <InProfile key={tool.id} tool={tool}><BesideReport tool={tool} /></InProfile>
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
      <InProfile key={tool.id} tool={tool}><SettingsOf tool={tool} /></InProfile>
      <ProfileSettings key={`profiles-${tool.id}`} tool={tool} />
      <RemoveToolButton tool={tool} />
    </div>
  )
}

// تقرير الأداة: إحصائياتها وتتبع الإنجاز
export function ToolStatsPage() {
  const tool = useOpenTool()
  const isLaptop = useIsLaptop()
  if (!tool) return <Navigate to="/" replace />

  return (
    <div className="page is-wide is-report">
      <PageHeader
        title={tool.statsTitle ?? `تقرير ${tool.name}`}
        inner
        action={isLaptop ? <ToolActions tool={tool} /> : undefined}
      />
      <InProfile key={tool.id} tool={tool}>{tool.Stats ? <tool.Stats /> : <ComingSoon {...UNAVAILABLE} />}</InProfile>
    </div>
  )
}

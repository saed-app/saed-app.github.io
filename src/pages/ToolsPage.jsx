import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import ToolsGrid from '../components/ToolsGrid.jsx'
import { useEnabledTools } from '../core/enabledTools.jsx'

// «أدواتي» على اللابتوب: كل ما أضافه المستخدم، بترتيبه. وفي الجوال والتابلت يعرضها العمود (ToolsDock)
export default function ToolsPage() {
  const navigate = useNavigate()
  const { enabledTools } = useEnabledTools()

  return (
    <div className="page">
      <PageHeader title="أدواتي" />
      {enabledTools.length === 0 && <p className="muted">لم تضف أي أداة بعد</p>}
      <ToolsGrid onSelect={(id) => navigate(`/tool/${id}`)} onOpenStore={() => navigate('/store')} />
    </div>
  )
}

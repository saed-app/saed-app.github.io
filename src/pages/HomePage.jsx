import { useNavigate } from 'react-router-dom'
import { ChevronStartIcon, PlusIcon } from '../components/Icons.jsx'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { fromDay, useToday } from '../core/dates.js'
import { useSettings } from '../core/settings.jsx'
import ToolTile from '../components/ToolTile.jsx'

const HIJRI = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const GREGORIAN = new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const WEEKDAY = new Intl.DateTimeFormat('ar', { weekday: 'long' })

export default function HomePage() {
  const navigate = useNavigate()
  const { enabledTools } = useEnabledTools()
  const { name, homeDate } = useSettings()
  const today = fromDay(useToday())
  const isEmpty = enabledTools.length === 0
  const trimmedName = name.trim()
  const greeting = trimmedName ? `أهلاً يا ${trimmedName}` : 'أهلاً بك'

  if (isEmpty) {
    return (
      <div className="page home">
        <h1>{greeting}</h1>
        <p>اختر ما تحتاجه، ودع الباقي.</p>
        <button type="button" className="add-tools pressable" onClick={() => navigate('/store')}>
          <PlusIcon size={20} />
          أضف أداة
        </button>
      </div>
    )
  }

  return (
    <div className="page home">
      <h1>{greeting}</h1>
      <div className="today-card">
        <span className="today-weekday">{WEEKDAY.format(today)}</span>
        {/* نوع التاريخ يُختار من الإعدادات: المظهر والتفضيلات */}
        <span className="today-date">
          {(homeDate === 'gregorian' ? GREGORIAN : HIJRI).format(today)}
        </span>
      </div>

      {/* ملخص اليوم من كل أداة تعرّف Home، بترتيب المستخدم */}
      <div className="home-cards">
        {enabledTools
          .filter((tool) => tool.Home)
          .map((tool) => (
            <section className="home-card" key={tool.id} aria-label={tool.name}>
              <button type="button" className="home-card-head pressable" onClick={() => navigate(`/tool/${tool.id}`)}>
                <ToolTile tool={tool} size="small" />
                <h2>{tool.name}</h2>
                <ChevronStartIcon size={20} />
              </button>
              <div className="home-card-body">
                <tool.Home />
              </div>
            </section>
          ))}
      </div>
    </div>
  )
}

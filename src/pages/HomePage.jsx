import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusIcon } from '../components/Icons.jsx'
import { EachProfile } from '../components/Profiles.jsx'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { fromDay, useToday } from '../core/dates.js'
import { HomeOnce } from '../core/homeOnce.jsx'
import { selectProfile } from '../core/profiles.js'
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
  // ما عرضه كل قسم من المهام، حتى لا تتكرر المهمة في قسم بعده
  const [shown, setShown] = useState({})
  const onShow = useCallback((order, ids) => setShown((old) => ((old[order] ?? '') === ids ? old : { ...old, [order]: ids })), [])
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
      {trimmedName && <p className="home-greeting">{greeting}</p>}
      <h1>{WEEKDAY.format(today)}</h1>
      {/* نوع التاريخ يُختار من الإعدادات: المظهر */}
      <p className="today-date">{(homeDate === 'gregorian' ? GREGORIAN : HIJRI).format(today)}</p>

      {/* ما يخص اليوم فقط، بترتيب المستخدم. والأداة التي ليس فيها شيء اليوم يخفيها التنسيق (app.css) */}
      <div className="home-sections">
        {enabledTools
          .filter((tool) => tool.Home && tool.today)
          .map((tool, toolIndex) => (
            <EachProfile key={tool.id} tool={tool}>
              {(profile, title, profileIndex) => (
                <section className="home-section" aria-label={title}>
                  <h2>
                    <button
                      type="button"
                      className="home-section-head"
                      onClick={() => {
                        selectProfile(tool.id, profile.id)
                        navigate(`/tool/${tool.id}`)
                      }}
                    >
                      <ToolTile tool={tool} size="small" />
                      {title}
                    </button>
                  </h2>
                  <div className="home-section-body">
                    <HomeOnce order={toolIndex * 1000 + profileIndex} shown={shown} onShow={onShow}>
                      <tool.Home />
                    </HomeOnce>
                  </div>
                </section>
              )}
            </EachProfile>
          ))}
      </div>
      <p className="home-none">لا شيء عليك اليوم.</p>
    </div>
  )
}

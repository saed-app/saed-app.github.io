import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GearIcon } from '../components/Icons.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { EachProfile } from '../components/Profiles.jsx'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { formatFullDay, formatWeekday, useToday } from '../core/dates.js'
import { num } from '../core/numerals.js'
import { HomeOnce } from '../core/homeOnce.jsx'
import { selectProfile, storesOf, useSavedProfiles } from '../core/profiles.js'
import { useSettings } from '../core/settings.jsx'
import { useToolStores } from '../core/toolData.js'
import { useIsLaptop } from '../core/viewport.js'
import { countOf, WORDS } from '../core/words.js'
import Starter from '../components/Starter.jsx'
import ToolTile from '../components/ToolTile.jsx'
import Upcoming from '../components/Upcoming.jsx'

// ما على المستخدم اليوم في سطر واحد: «عندك 3 مهام وموعد واحد ودفعتان».
// tasks عدد المهام من كل الأدوات، والبقية من todayCount في ملف كل أداة: [العدد، الكلمة من WORDS]
function useTodayLine(tools, tasks, today) {
  const [saved] = useSavedProfiles()
  const counted = tools.filter((tool) => tool.todayCount).flatMap((tool) => storesOf(saved, tool).map((store) => ({ tool, store })))
  const values = useToolStores(counted.map(({ store }) => store))
  const totals = new Map([['task', tasks]])
  counted.forEach(({ tool }, index) => {
    const [count, word] = tool.todayCount(values[index], today)
    totals.set(word, (totals.get(word) ?? 0) + count)
  })
  const parts = [...totals].filter(([, count]) => count > 0).map(([word, count]) => countOf(count, WORDS[word]))
  return parts.length ? `عندك ${parts.join(' و')}` : ''
}

export default function HomePage({ onOpenSettings }) {
  const navigate = useNavigate()
  const isLaptop = useIsLaptop()
  const { enabledTools } = useEnabledTools()
  const { name, homeDate, updateSettings } = useSettings()
  const today = useToday()
  // ما عرضه كل قسم من المهام، حتى لا تتكرر المهمة في قسم بعده
  const [shown, setShown] = useState({})
  const [all, setAll] = useState({})
  const onShow = useCallback((order, ids, every) => {
    const put = (value) => (old) => ((old[order] ?? '') === value ? old : { ...old, [order]: value })
    setShown(put(ids))
    setAll(put(every))
  }, [])
  const tasks = new Set(Object.values(all).flatMap((ids) => ids.split(' ')).filter(Boolean)).size
  const line = useTodayLine(enabledTools, tasks, today)
  const isEmpty = enabledTools.length === 0
  const dated = enabledTools.filter((tool) => tool.upcoming)
  const trimmedName = name.trim()
  const greeting = trimmedName ? `أهلاً يا ${trimmedName}` : 'أهلاً بك'

  // إعدادات التطبيق في سطر العنوان، وعلى اللابتوب مكانها أسفل عمود القائمة
  const gear = isLaptop ? undefined : (
    <button type="button" className="icon-button home-gear pressable" aria-label="الإعدادات" onClick={onOpenSettings}>
      <GearIcon active />
    </button>
  )

  if (isEmpty) {
    return (
      <div className="page home">
        <Starter greeting={greeting} action={gear} />
      </div>
    )
  }

  return (
    <div className="page home is-wide">
      <PageHeader title={formatWeekday(today)} action={gear}>
        {trimmedName && <p className="home-greeting">{greeting}</p>}
        {/* الضغط على التاريخ يبدله بين هجري وميلادي، وهو نفسه «نوع التاريخ» في إعدادات المظهر */}
        <button
          type="button"
          className="today-date"
          aria-label={`${formatFullDay(today, homeDate)}، اضغط لتبديل نوع التاريخ`}
          onClick={() => updateSettings({ homeDate: homeDate === 'gregorian' ? 'hijri' : 'gregorian' })}
        >
          {formatFullDay(today, homeDate)}
        </button>
        {line && <p className="today-line">{line}</p>}
      </PageHeader>

      <div className="with-side">
        <div>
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
          {/* يوم بلا شيء: أدوات المستخدم أمامه بدل صفحة فارغة */}
          <div className="home-none">
            <p>لا شيء عليك اليوم.</p>
            <h2>افتح أداة</h2>
            <div className="store-list">
              {enabledTools.slice(0, 6).map((tool) => (
                <button type="button" className="store-row" key={tool.id} onClick={() => navigate(`/tool/${tool.id}`)}>
                  <ToolTile tool={tool} />
                  <span className="store-row-text">
                    <span className="store-row-name">{tool.name}</span>
                    <span className="store-row-description">{num(tool.description)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* على اللابتوب: الأيام القادمة بجانب اليوم */}
        {isLaptop && dated.length > 0 && <Upcoming tools={dated} />}
      </div>
    </div>
  )
}

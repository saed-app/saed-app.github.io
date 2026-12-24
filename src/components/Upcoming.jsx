import { useNavigate } from 'react-router-dom'
import { addDays, useDates } from '../core/dates.js'
import { profilesOf, selectProfile, storesOf, useSavedProfiles } from '../core/profiles.js'
import { useToolStores } from '../core/toolData.js'

// ما له موعد بعد اليوم، على اللابتوب فقط: عمود بجانب اليوم في الرئيسية، وفي الأدوات التي تعمل بالأيام

const DAYS = 30
const MAX = 12

// كل يوم وتحته ما فيه. items مرتبة، و dayOf يوم كل منها، و children يرسم قائمة اليوم
export function ByDay({ items, dayOf = (item) => item.day, children }) {
  const { relativeDay } = useDates()
  const days = [...new Set(items.map(dayOf))]
  return days.map((day) => (
    <div className="day-group" key={day}>
      <h3>{relativeDay(day)}</h3>
      {children(items.filter((item) => dayOf(item) === day))}
    </div>
  ))
}

// يجمعها من كل أداة فيها upcoming، بكل أوضاعها
function useUpcoming(tools) {
  const { today } = useDates()
  const [saved] = useSavedProfiles()
  const sources = tools.flatMap((tool) => {
    const profiles = profilesOf(saved, tool.id)
    return storesOf(saved, tool).map((store, index) => ({ tool, store, profile: profiles[index].id }))
  })
  const values = useToolStores(sources.map(({ store }) => store))
  const last = addDays(today, DAYS)
  return sources
    .flatMap(({ tool, profile }, index) => tool.upcoming(values[index], today).map((item) => ({ profile, ...item, tool, key: `${tool.id}:${profile}:${item.id}` })))
    .filter((item) => item.day > today && item.day <= last)
    .sort((a, b) => a.day.localeCompare(b.day) || (a.time ?? '99').localeCompare(b.time ?? '99'))
}

// في الرئيسية. الضغط على السطر يفتح أداته
export default function Upcoming({ tools }) {
  const navigate = useNavigate()
  const items = useUpcoming(tools)
  return (
    <section className="side-column" aria-label="الأيام القادمة">
      <h2>الأيام القادمة</h2>
      {items.length === 0 && <p className="muted">لا شيء قادم.</p>}
      <ByDay items={items.slice(0, MAX)}>
        {(list) => (
          <ul>
            {list.map(({ key, tool, profile, title, note }) => (
              <li key={key}>
                <button
                  type="button"
                  className="next-row"
                  onClick={() => {
                    selectProfile(tool.id, profile)
                    navigate(`/tool/${tool.id}`)
                  }}
                >
                  <span className="grow">{title}</span>
                  <span className="muted">{note}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </ByDay>
      {items.length > MAX && <p className="muted">والبقية في أدواتها.</p>}
    </section>
  )
}

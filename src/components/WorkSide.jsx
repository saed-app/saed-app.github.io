import { useNavigate } from 'react-router-dom'
import { useDates } from '../core/dates.js'
import { num } from '../core/numerals.js'
import { placeOf } from '../core/profileContext.js'
import { profileData, profilesOf, selectProfile, useSavedProfiles } from '../core/profiles.js'
import { isResting, placesOf, tasksIn } from '../core/taskPlaces.js'
import { toolStore, useToolStores } from '../core/toolData.js'
import { projectTasks } from '../tools/projects/views.jsx'
import { DATA as TASKS } from '../tools/tasks/logic.js'
import { EachProfile } from './Profiles.jsx'
import ToolTile from './ToolTile.jsx'
import { Progress } from './ui.jsx'

// عمود «شغلك» بجانب اليوم في الرئيسية، على اللابتوب فقط: المشاريع الجارية، ثم المال،
// ومن لا يستخدم أحدهما تظهر له أدواته مكانه

const MAX_PROJECTS = 5

// كل وضع من كل أداة ومخزنه
const placesFor = (tools, saved) =>
  tools.flatMap((tool) => {
    const profiles = profilesOf(saved, tool.id)
    return profiles.map((profile) => ({ tool, profile, several: profiles.length > 1, store: profileData(tool, profile.id) }))
  })

// المشاريع التي يعمل عليها من كل الأوضاع، والأقرب تسليماً أولاً
function useActiveProjects(tools, saved, today) {
  const places = placesFor(tools.filter((tool) => tool.id === 'projects'), saved)
  const [{ items }, ...values] = useToolStores([toolStore(TASKS.key, TASKS.defaults), ...places.map(({ store }) => store)])
  return places
    .flatMap(({ tool, profile, store }, index) => {
      const place = placeOf(tool.id, profile.id)
      const tasks = tasksIn(items, place).filter((item) => !isResting(item, today))
      const spots = Object.fromEntries(tasks.map((item) => [item.id, placesOf(item)[place]]))
      return values[index].items
        .filter((item) => item.state === 'active' && item.title.trim())
        .map((item) => ({ ...item, ...projectTasks(tasks, spots, item.id), tool, profile, store }))
    })
    .sort((a, b) => (a.day ?? '9').localeCompare(b.day ?? '9'))
}

// أسطر المال من كل أداة فيها money
function useMoney(tools, saved, today) {
  const places = placesFor(tools.filter((tool) => tool.money), saved)
  const values = useToolStores(places.map(({ store }) => store))
  return places.flatMap(({ tool, profile, several }, index) =>
    tool.money(values[index], today).map((row) => ({ ...row, key: `${placeOf(tool.id, profile.id)}:${row.label}`, label: several ? `${row.label} (${profile.name})` : row.label, tool, profile })),
  )
}

function ToolNumber({ tool }) {
  const headline = tool.useHeadline()
  return headline && <span className="muted">{headline.big}</span>
}

export default function WorkSide({ tools }) {
  const navigate = useNavigate()
  const { today } = useDates()
  const [saved] = useSavedProfiles()
  const projects = useActiveProjects(tools, saved, today)
  const money = useMoney(tools, saved, today)

  const open = (tool, profile) => {
    selectProfile(tool.id, profile.id)
    navigate(`/tool/${tool.id}`)
  }
  // ما ظهر فوق لا يتكرر في قائمة الأدوات
  const full = projects.length > 0 && money.length > 0
  const rest = full ? [] : tools.filter((tool) => !(projects.length && tool.id === 'projects') && !(money.length && tool.money)).slice(0, 6)

  return (
    <aside className="side-column" aria-label="شغلك">
      {projects.length > 0 && (
        <section className="side-group" aria-label="مشاريعك">
          <h2>مشاريعك</h2>
          <ul>
            {projects.slice(0, MAX_PROJECTS).map(({ id, title, done, total, tool, profile, store }) => (
              <li key={id}>
                <button
                  type="button"
                  className="next-row project-row"
                  onClick={() => {
                    store.update({ openId: id })
                    open(tool, profile)
                  }}
                >
                  <span className="grow">{title}</span>
                  <span className="muted">{total ? num(`${Math.round((done / total) * 100)}%`) : 'بلا خطوات'}</span>
                  {total > 0 && <Progress label={`تقدم ${title}`} value={done} max={total} />}
                </button>
              </li>
            ))}
          </ul>
          {projects.length > MAX_PROJECTS && <p className="muted">والبقية في المشاريع.</p>}
        </section>
      )}
      {money.length > 0 && (
        <section className="side-group" aria-label="المال">
          <h2>المال</h2>
          <ul>
            {money.map(({ key, label, value, tool, profile }) => (
              <li key={key}>
                <button type="button" className="next-row" onClick={() => open(tool, profile)}>
                  <span className="grow">{label}</span>
                  <strong>{value}</strong>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {rest.length > 0 && (
        <section className="side-group is-tools" aria-label="أدواتك">
          <h2>أدواتك</h2>
          <ul>
            {rest.map((tool) => (
              <EachProfile key={tool.id} tool={tool}>
                {(profile, title) => (
                  <li>
                    <button type="button" className="next-row" onClick={() => open(tool, profile)}>
                      <ToolTile tool={tool} size="small" />
                      <span className="grow">{title}</span>
                      {tool.useHeadline && <ToolNumber tool={tool} />}
                    </button>
                  </li>
                )}
              </EachProfile>
            ))}
          </ul>
        </section>
      )}
    </aside>
  )
}

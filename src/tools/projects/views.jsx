import { num } from '../../core/numerals.js'
import FillTemplate, { useTaskSheet } from '../../components/FillTemplate.jsx'
import { useSendTask } from '../../components/SendTask.jsx'
import { DoneSection, QuickAdd, RecordBar, RecordCard, TaskLine, TaskTray } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import Toggle from '../../components/Toggle.jsx'
import { DayPicker, Empty, Field, Progress, Ranks, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { daysBetween, useDates } from '../../core/dates.js'
import { useHomeOnce } from '../../core/homeOnce.jsx'
import { usePlacedTasks } from '../../core/placedTasks.js'
import { useLinked } from '../../core/projects.js'
import { useRecords } from '../../core/records.js'
import { placesOf, takeOut, tasksIn } from '../../core/taskPlaces.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'
import { countAfter, countOf, formatNumber, WORDS } from '../../core/words.js'

// مكان المهمة { spot: رقم المشروع }
export const DATA = { key: 'tool:projects', defaults: { items: [], openId: null, keepDone: false } }

const STATES = [{ value: 'active', label: 'أعمل عليه' }, { value: 'paused', label: 'متوقف' }, { value: 'done', label: 'انتهى' }]

export function projectTasks(items, place, id) {
  const list = items.filter((item) => place[item.id]?.spot === id).sort((a, b) => place[a.id].at - place[b.id].at)
  const open = list.filter((item) => !item.doneAt).sort((a, b) => Boolean(a.fixed) - Boolean(b.fixed))
  // الثابتة ترجع كل يوم، فلا تُحسب من تقدم المشروع
  const steps = list.filter((item) => !item.fixed)
  const done = steps.filter((item) => item.doneAt).length
  return { list, open, done, total: steps.length, next: open[0] }
}

function deadlineText(day, today, relativeDay) {
  if (!day) return null
  const left = daysBetween(today, day)
  return left < 0 ? `متأخر منذ ${countAfter(-left, WORDS.day)}` : `التسليم ${relativeDay(day)}`
}

// 90 دقيقة تُكتب 1:30
const hours = (minutes) => <span className="ltr-num">{num(`${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`)}</span>

// وقت المشروع وما صُرف عليه. وإذا اختلفت العملات فلكل عملة مجموعها
const moneyOf = (linked, key) => {
  const money = new Map()
  for (const { [key]: amount, currency } of linked) if (amount) money.set(currency, (money.get(currency) ?? 0) + Math.round(amount * 100))
  return [...money].map(([currency, value]) => ({ currency, amount: value / 100 }))
}
export const totals = (linked) => ({ minutes: linked.reduce((sum, part) => sum + part.minutes, 0), money: moneyOf(linked, 'amount') })

function Totals({ linked }) {
  const { minutes, money } = totals(linked)
  const tiles = (label, list) => list.map(({ currency, amount }) => ({ label, value: formatNumber(amount), hint: currency }))
  const items = [...(minutes ? [{ label: 'وقت العمل', value: hours(minutes), hint: 'بالساعات والدقائق' }] : []), ...tiles('الدخل', moneyOf(linked, 'income')), ...tiles('المصروفات', money)]
  return items.length > 0 && <StatTiles items={items} />
}

// ما رُبط بالمشروع من الأدوات الأخرى، والضغط يفتحه في أداته
function Linked({ linked }) {
  const { relativeDay } = useDates()
  if (linked.every((part) => !part.rows.length && !part.minutes)) return <p className="muted">اختر هذا المشروع في ملاحظاتك أو مصروفاتك أو وقتك، وتجدها كلها هنا.</p>
  return linked.filter((part) => part.rows.length).map((part) => (
    <Section key={part.key} title={part.title} count={part.rows.length}>
      <ul className="list">
        {part.rows.map((row) => (
          <li className="item" key={row.id}>
            <button type="button" className="item-main" onClick={() => part.open(row.id)}>
              <span className="item-title">{row.title}</span>
              {row.day && <span className="item-meta">{relativeDay(row.day)}</span>}
            </button>
            {row.amount !== undefined && <span className="item-end">{row.income ? <span className="ltr-num">+{formatNumber(row.amount)}</span> : formatNumber(row.amount)}</span>}
          </li>
        ))}
      </ul>
    </Section>
  ))
}

export function Page() {
  const records = useRecords(DATA)
  const tasks = usePlacedTasks(DATA)
  const { today, relativeDay } = useDates()
  const { openTask, sheet } = useTaskSheet(tasks)
  const { onSend, sendSheet } = useSendTask(tasks)
  const { current, change } = records
  const { data } = tasks
  const linked = useLinked()
  const create = () => records.create({ day: null, state: 'active', note: '' })
  useToolAdd(create)
  if (!records.ready || !tasks.ready) return null

  // شاركها المستخدم من أداة أخرى ولم يضعها في مشروع بعد
  const loose = tasks.open.filter((task) => !data.items.some((item) => item.id === data.place[task.id].spot))

  // خطوات المشروع تُحذف معه، إلا ما كان في أداة أخرى
  function removeProject() {
    const list = tasksIn(tasks.all, tasks.tool).filter((item) => placesOf(item)[tasks.tool].spot === current.id)
    const before = tasks.all
    records.remove('تم حذف المشروع وخطواته.', () => {
      const ids = new Set(list.map((task) => task.id))
      tasks.setItems((all) => [...all.filter((item) => !ids.has(item.id)), ...before.filter((item) => ids.has(item.id))])
    })
    tasks.setItems((all) => list.reduce((next, task) => takeOut(next, task.id, tasks.tool), all))
  }

  if (current) {
    const { list, open, done, total, next } = projectTasks(tasks.items, data.place, current.id)
    const rest = [...open.slice(1), ...(data.keepDone ? list.filter((item) => item.doneAt) : [])]
    const parts = linked.of(current.id)
    return (
      <div className="tool-body stack">
        <RecordBar back="كل المشاريع" onBack={records.close} onDelete={removeProject} />
        <TextInput className="title-field" aria-label="اسم المشروع" placeholder="اسم المشروع" maxLength={80} value={current.title} onChange={(event) => change({ title: event.target.value })} />
        <ToolChoice label="حالة المشروع" options={STATES} value={current.state} onChange={(state) => change({ state })} />
        {total > 0 && <div className="stack-s"><Progress label="تقدم المشروع" value={done} max={total} /><p className="muted">{num(done)} من {countAfter(total, WORDS.task)}</p></div>}
        <Totals linked={parts} />
        {next && (
          <Section title="الخطوة التالية">
            <ul className="list is-next"><TaskLine task={next} onToggle={tasks.toggle} onOpen={openTask} onSend={onSend} /></ul>
          </Section>
        )}
        {rest.length > 0 && <Section title="بعدها"><ul className="list">{rest.map((task) => <TaskLine key={task.id} task={task} onToggle={tasks.toggle} onOpen={openTask} onSend={onSend} />)}</ul></Section>}
        <QuickAdd id="projects" label="خطوة في المشروع" onAdd={(text) => tasks.add(text, { spot: current.id })} />
        <TaskTray title="بلا مشروع" startOpen tasks={loose} onPick={(task) => tasks.setPlace(task.id, { spot: current.id, at: Date.now() })} />
        <FillTemplate toolId="projects" auto={false} spots={[{ value: current.id, label: 'الخطوات' }]} onFill={(rows) => tasks.fill(rows.map(({ task }) => [task.id, { spot: current.id }]))} />
        <DayPicker allowNone label="موعد التسليم" value={current.day} onChange={(day) => change({ day })} />
        <Field label="عن المشروع"><TextArea placeholder="روابط، أو أسماء، أو ما اتفقتم عليه" value={current.note} onChange={(event) => change({ note: event.target.value })} /></Field>
        {linked.any && <Linked linked={parts} />}
        {sheet}
        {sendSheet}
      </div>
    )
  }

  const groups = STATES.map((state) => ({ ...state, list: records.items.filter((item) => item.state === state.value).sort((a, b) => (a.day ?? '9').localeCompare(b.day ?? '9')) }))
  return (
    <div className="tool-body stack">
      {records.items.length === 0 && <Empty title="كل مشروع وخطوته التالية" text="افتح مشروعاً، واكتب خطواته، وستعرف دائماً ماذا بعد." />}
      {loose.length > 0 && <div className="notice"><p className="grow">وصلتك من أداة أخرى {countOf(loose.length, WORDS.task)}. افتح مشروعاً لتضيفها إليه.</p></div>}
      {groups.filter((group) => group.list.length).map((group) => (
        <Section key={group.value} title={group.label} count={group.list.length}>
          <div className="note-grid">
            {group.list.map((project) => {
              const { total, done, next } = projectTasks(tasks.items, data.place, project.id)
              return (
                <RecordCard key={project.id} title={project.title} badge={total ? num(`${Math.round((done / total) * 100)}%`) : undefined} meta={deadlineText(project.state === 'done' ? null : project.day, today, relativeDay)} onOpen={() => records.open(project.id)}>
                  {project.state === 'active' && <span className="muted">{next ? `التالي: ${next.text}` : 'أضف الخطوة التالية'}</span>}
                </RecordCard>
              )
            })}
          </div>
        </Section>
      ))}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="إظهار الخطوات المنجزة" hint="تجدها دائماً في «تقرير»"><Toggle label="إظهار الخطوات المنجزة" checked={data.keepDone} onChange={(keepDone) => update({ keepDone })} /></ToolSetting>
}

export function Stats() {
  const tasks = usePlacedTasks(DATA)
  const { data } = tasks
  const linked = useLinked()
  const time = data.items.map((item) => ({ key: item.id, label: item.title, value: totals(linked.of(item.id)).minutes })).filter((item) => item.value).sort((a, b) => b.value - a.value)
  const active = data.items.filter((item) => item.state === 'active')
  const stuck = active.filter((item) => !projectTasks(tasks.items, data.place, item.id).next)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'تعمل عليها', value: active.length }, { label: 'انتهت', value: data.items.filter((item) => item.state === 'done').length }, { label: 'بلا خطوة تالية', value: stuck.length }]} />
      <Section title="التقدم"><div className="card">{active.length ? <Ranks label="تقدم المشاريع" max={100} format={(value) => `${value}%`} data={active.map((item) => { const { total, done } = projectTasks(tasks.items, data.place, item.id); return { key: item.id, label: item.title, value: total ? Math.round((done / total) * 100) : 0 } })} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
      {time.length > 0 && <Section title="وقت العمل بالساعات"><div className="card"><Ranks label="وقت العمل حسب المشروع" format={(value) => formatNumber(value / 60)} data={time} /></div></Section>}
      <DoneSection items={tasks.items} onToggle={tasks.toggle} />
    </div>
  )
}

export function Home() {
  const tasks = usePlacedTasks(DATA)
  const next = tasks.data.items.filter((item) => item.state === 'active').map((item) => ({ project: item, task: projectTasks(tasks.items, tasks.data.place, item.id).next })).filter((row) => row.task)
  const { shown } = useHomeOnce(next.map((row) => ({ id: row.task.id, ...row })), 3)
  if (!tasks.ready) return null
  if (!shown.length) return <p className="muted">لا خطوات في مشاريعك الآن.</p>
  return <ul>{shown.map(({ project, task }) => <TaskLine key={task.id} task={task} onToggle={tasks.toggle} meta={project.title} />)}</ul>
}

export function useHeadline() {
  const [{ items, openId }] = useToolData(DATA.key, DATA.defaults)
  const active = items.filter((item) => item.state === 'active').length
  return active && !openId ? { big: countOf(active, WORDS.project), note: 'قيد العمل' } : null
}

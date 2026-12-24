import { CheckIcon, CloseIcon, PlusIcon } from '../../components/Icons.jsx'
import { ProjectField } from '../../components/ProjectField.jsx'
import { QuickAdd, RecordBar, RecordCard } from '../../components/TaskParts.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, IconAction, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { monthKey, useDates } from '../../core/dates.js'
import { useOpened, useProjects } from '../../core/projects.js'
import { useRecords } from '../../core/records.js'
import { putIn } from '../../core/taskPlaces.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, toolStore, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { DATA as TASKS, emptyTask, saveTask } from '../tasks/logic.js'

// actions: ما اتفقتم على تنفيذه { id, text, taskId }، و taskId إذا صار مهمة
export const DATA = { key: 'tool:meetings', defaults: { items: [], openId: null, autoTask: false } }

const isWritten = (item) => Boolean(item.title.trim() || item.agenda.trim() || item.notes.trim() || item.decisions.length || item.actions.length)

export const forProject = ({ items }, id) => ({
  rows: items.filter((item) => item.project === id && isWritten(item)).sort((a, b) => b.day.localeCompare(a.day)).map((item) => ({ id: item.id, title: item.title || 'اجتماع بلا عنوان', day: item.day })),
})

export function summary(meeting, dayText) {
  const list = (title, rows) => (rows.length ? `\n\n${title}\n${rows.map((row) => `- ${row.text}`).join('\n')}` : '')
  return `${meeting.title || 'اجتماع'} (${dayText})${meeting.who.trim() ? `\nالحضور: ${meeting.who.trim()}` : ''}${list('القرارات:', meeting.decisions)}${list('المطلوب:', meeting.actions)}`
}

export function Page() {
  const records = useRecords(DATA, isWritten)
  const { today, relativeDay, formatDay } = useDates()
  const { data, current, change } = records
  const create = () => records.create({ day: today, who: '', agenda: '', notes: '', decisions: [], actions: [] })
  const { projects, nameOf } = useProjects()
  useToolAdd(create)
  useOpened(records.open)
  if (!records.ready) return null

  // المطلوب بعد اجتماع مشروع يصير من خطوات المشروع أيضاً
  function toTask(text) {
    const project = projects.find((item) => item.id === current.project)
    const [task] = saveTask([], { ...emptyTask(), text, note: current.title.trim() }, today)
    toolStore(TASKS.key, TASKS.defaults).update((state) => ({ items: project ? putIn([...state.items, task], task.id, project.place, { spot: project.id }) : [...state.items, task] }))
    return task.id
  }

  if (current) {
    const drop = (list, id) => change((item) => ({ [list]: item[list].filter((row) => row.id !== id) }))
    return (
      <div className="tool-body stack">
        <RecordBar back="كل الاجتماعات" onBack={records.close} onDelete={() => records.remove('تم حذف الاجتماع.')} />
        <TextInput className="title-field" aria-label="عنوان الاجتماع" placeholder="عنوان الاجتماع" maxLength={100} value={current.title} onChange={(event) => change({ title: event.target.value })} />
        <DayPicker label="اليوم" value={current.day} onChange={(day) => change({ day })} />
        <Field label="الحضور"><TextInput placeholder="أسماء من حضر" maxLength={200} value={current.who} onChange={(event) => change({ who: event.target.value })} /></Field>
        <ProjectField value={current.project} onChange={(project) => change({ project })} />
        <Field label="قبل الاجتماع: ماذا تريد أن تخرج به؟"><TextArea placeholder="المحاور والأسئلة" value={current.agenda} onChange={(event) => change({ agenda: event.target.value })} /></Field>
        <Field label="أثناء الاجتماع"><TextArea minRows={4} placeholder="اكتب ما يقال باختصار" value={current.notes} onChange={(event) => change({ notes: event.target.value })} /></Field>
        <Section title="القرارات" count={current.decisions.length}>
          <div className="stack-s">
            {current.decisions.length > 0 && <ul className="list">{current.decisions.map((row) => <li className="item" key={row.id}><span className="item-title grow">{row.text}</span><IconAction label={`حذف ${row.text}`} onClick={() => drop('decisions', row.id)}><CloseIcon size={18} /></IconAction></li>)}</ul>}
            <QuickAdd id="meeting-decision" label="قرار اتفقتم عليه" onAdd={(text) => change((item) => ({ decisions: [...item.decisions, { id: newId(), text }] }))} />
          </div>
        </Section>
        <Section title="المطلوب بعده" count={current.actions.length}>
          <div className="stack-s">
            {current.actions.length > 0 && (
              <ul className="list">
                {current.actions.map((row) => (
                  <li className="item" key={row.id}>
                    <span className="item-title grow">{row.text}</span>
                    {row.taskId ? <span className="chip"><CheckIcon size={14} />في مهامي</span> : <Button kind="ghost" onClick={() => { const taskId = toTask(row.text); change((item) => ({ actions: item.actions.map((other) => (other.id === row.id ? { ...other, taskId } : other)) })) }}><PlusIcon size={18} />مهامي</Button>}
                    <IconAction label={`حذف ${row.text}`} onClick={() => drop('actions', row.id)}><CloseIcon size={18} /></IconAction>
                  </li>
                ))}
              </ul>
            )}
            <QuickAdd id="meeting-action" label="من سيفعل ماذا؟" onAdd={(text) => { const taskId = data.autoTask ? toTask(text) : null; change((item) => ({ actions: [...item.actions, { id: newId(), text, taskId }] })) }} />
          </div>
        </Section>
        <Button kind="ghost" onClick={() => navigator.clipboard?.writeText(summary(current, formatDay(current.day))).then(() => showToast('تم نسخ الملخص.'), () => showToast('تعذر النسخ.'))}>انسخ ملخصاً ترسله للحضور</Button>
      </div>
    )
  }

  const list = [...records.items].sort((a, b) => b.day.localeCompare(a.day) || b.createdAt - a.createdAt)
  return (
    <div className="tool-body stack">
      {list.length === 0 ? (
        <Empty title="اخرج من الاجتماع بنتيجة" text="اكتب ما تريده قبله، وقراراته، ومن سيفعل ماذا بعده." />
      ) : (
        <div className="note-grid">
          {list.map((item) => <RecordCard key={item.id} title={item.title || 'اجتماع بلا عنوان'} meta={[relativeDay(item.day), item.who, nameOf(item.project)].filter(Boolean).join('، ')} badge={item.actions.length ? `المطلوب ${item.actions.length}` : undefined} onOpen={() => records.open(item.id)} />)}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="أضف المطلوب إلى مهامي وحده" hint="كل ما تكتبه في «المطلوب بعده»"><Toggle label="أضف المطلوب إلى مهامي وحده" checked={data.autoTask} onChange={(autoTask) => update({ autoTask })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const month = items.filter((item) => monthKey(item.day) === monthKey(today))
  const empty = month.filter((item) => item.day <= today && !item.decisions.length && !item.actions.length).length
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'اجتماعات هذا الشهر', value: month.length }, { label: 'القرارات', value: month.reduce((sum, item) => sum + item.decisions.length, 0) }, { label: 'المطلوب بعدها', value: month.reduce((sum, item) => sum + item.actions.length, 0) }, { label: 'بلا نتيجة', value: empty }]} />
      <p className="muted">إذا كثرت الاجتماعات التي بلا نتيجة، فجرّب أن تكتفي برسالة.</p>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const list = data.items.filter((item) => item.day === today && isWritten(item))
  return list.length ? <><p>{list[0].title || 'اجتماع بلا عنوان'}</p>{list.length > 1 && <p className="muted">ومعه {countOf(list.length - 1, WORDS.meeting)}</p>}</> : <p className="muted">لا اجتماعات اليوم.</p>
}

export const todayCount = ({ items }, today) => [items.filter((item) => item.day === today && isWritten(item)).length, 'meeting']

export function useHeadline() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const [count, word] = todayCount(data, today)
  return count && !data.openId ? { big: countOf(count, WORDS[word]), note: 'اليوم' } : null
}

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items }, today) =>
  items.filter((item) => item.day > today && isWritten(item)).map(({ id, day, title }) => ({ id, day, title: title || 'اجتماع بلا عنوان', note: 'اجتماع' }))

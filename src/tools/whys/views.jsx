import { CheckIcon } from '../../components/Icons.jsx'
import { RecordBar, RecordCard } from '../../components/TaskParts.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Empty, Field, Section, Stats as StatTiles, Stepper, TextArea, TextInput } from '../../components/ui.jsx'
import { toDay, useDates } from '../../core/dates.js'
import { useRecords } from '../../core/records.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { toolStore, useToolData } from '../../core/toolData.js'
import { DATA as TASKS, emptyTask, saveTask } from '../tasks/logic.js'

export const DATA = { key: 'tool:whys', defaults: { items: [], openId: null, depth: 5 } }

const isWritten = (item) => Boolean(item.title.trim() || item.answers.some((answer) => answer.trim()) || item.fix.trim())
// آخر جواب مكتوب هو أقرب ما وصلنا إليه من السبب
export const rootOf = (item) => item.answers.findLast((answer) => answer.trim())?.trim() ?? null

export function Page() {
  const records = useRecords(DATA, isWritten)
  const { today, relativeDay } = useDates()
  const { data, current, change } = records
  const create = () => records.create({ answers: [], fix: '', taskId: null })
  useToolAdd(create)
  if (!records.ready) return null

  if (current) {
    const answered = current.answers.findLastIndex((answer) => answer.trim()) + 1
    const shown = current.title.trim() ? Math.max(answered, Math.min(data.depth, answered + 1)) : answered
    const write = (index, value) => change((item) => { const answers = [...item.answers]; while (answers.length <= index) answers.push(''); answers[index] = value; return { answers } })
    function toTask() {
      const [task] = saveTask([], { ...emptyTask(), text: current.fix, note: current.title.trim() }, today)
      toolStore(TASKS.key, TASKS.defaults).update((state) => ({ items: [...state.items, task] }))
      change({ taskId: task.id })
    }
    return (
      <div className="tool-body stack">
        <RecordBar back="كل المشكلات" onBack={records.close} onDelete={() => records.remove('تم حذف المشكلة.')} />
        <TextInput className="title-field" aria-label="المشكلة" placeholder="ما المشكلة؟ مثل: تأخر تسليم التقرير" maxLength={140} value={current.title} onChange={(event) => change({ title: event.target.value })} />
        <ol className="whys">
          {Array.from({ length: shown }, (_, index) => {
            const about = index ? current.answers[index - 1]?.trim() : current.title.trim()
            return (
              <li key={index}>
                <Field label={index ? 'ولماذا؟' : 'لماذا حدث؟'} hint={index && about ? `«${about}»` : undefined}>
                  <TextArea minRows={1} aria-label={`لماذا ${index + 1}`} value={current.answers[index] ?? ''} onChange={(event) => write(index, event.target.value)} />
                </Field>
              </li>
            )
          })}
        </ol>
        {answered >= 2 && (
          <Section title="السبب الأقرب">
            <div className="stack-s">
              <p className="hero-card is-accent">{rootOf(current)}</p>
              <Field label="ما الذي يمنع تكراره؟"><TextArea value={current.fix} onChange={(event) => change({ fix: event.target.value })} /></Field>
              {current.fix.trim() && (current.taskId ? <span className="chip"><CheckIcon size={14} />في مهامي</span> : <Button kind="ghost" onClick={toTask}>أضف الحل إلى مهامي</Button>)}
            </div>
          </Section>
        )}
      </div>
    )
  }

  return (
    <div className="tool-body stack">
      {records.items.length === 0 ? (
        <Empty title="عالج السبب، لا العرض" text="اكتب المشكلة، واسأل «لماذا؟» مرة بعد مرة حتى تصل إلى أصلها." action="مشكلة جديدة" onAction={create} />
      ) : (
        <div className="note-grid">{records.items.map((item) => <RecordCard key={item.id} title={item.title || 'مشكلة بلا عنوان'} meta={relativeDay(toDay(new Date(item.createdAt)))} badge={item.fix.trim() ? 'لها حل' : undefined} onOpen={() => records.open(item.id)}>{rootOf(item) && <span className="muted">السبب: {rootOf(item)}</span>}</RecordCard>)}</div>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="كم مرة تسأل؟" hint="الأصل خمس، وقد يكفي أقل"><Stepper label="كم مرة تسأل؟" min={3} max={8} value={data.depth} onChange={(depth) => update({ depth })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  return <StatTiles items={[{ label: 'مشكلات بحثتها', value: items.length }, { label: 'لها حل', value: items.filter((item) => item.fix.trim()).length }]} />
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const open = data.items.find((item) => item.title.trim() && !item.fix.trim())
  return <p className={open ? '' : 'muted'}>{open ? open.title : 'لا مشكلات مفتوحة.'}</p>
}

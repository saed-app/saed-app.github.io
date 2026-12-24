import { num } from '../../core/numerals.js'
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, RefreshIcon } from '../../components/Icons.jsx'
import { useState } from 'react'
import { QuickAdd, RecordBar, RecordCard } from '../../components/TaskParts.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Check, Empty, IconAction, Progress, Ranks, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { toDay, useDates } from '../../core/dates.js'
import { useRecords } from '../../core/records.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'

// كل إجراء: { title, steps: [{ id, text }], checked: [أرقام ما أُنجز], runs: [وقت كل مرة اكتمل فيها] }
export const DATA = { key: 'tool:checklists', defaults: { items: [], openId: null, inOrder: false } }

export function moveStep(steps, index, by) {
  const next = [...steps]
  const [step] = next.splice(index, 1)
  next.splice(index + by, 0, step)
  return next
}

export function tickStep(list, id) {
  const checked = list.checked.includes(id) ? list.checked.filter((other) => other !== id) : [...list.checked, id]
  const complete = list.steps.length > 0 && list.steps.every((step) => checked.includes(step.id))
  const was = list.steps.every((step) => list.checked.includes(step.id))
  return { checked, runs: complete ? [...list.runs, Date.now()] : was ? list.runs.slice(0, -1) : list.runs }
}

export function Page() {
  const records = useRecords(DATA, (item) => Boolean(item.title.trim() || item.steps.length))
  const { relativeDay } = useDates()
  const { data, current, change } = records
  const [editing, setEditing] = useState(false)
  const create = () => { setEditing(true); records.create({ steps: [], checked: [], runs: [] }) }
  useToolAdd(create)
  if (!records.ready) return null

  if (current) {
    const done = current.steps.filter((step) => current.checked.includes(step.id)).length
    const complete = current.steps.length > 0 && done === current.steps.length
    const edit = editing || !current.steps.length
    return (
      <div className="tool-body stack">
        <RecordBar back="كل الإجراءات" onBack={() => { setEditing(false); records.close() }} onDelete={() => records.remove('تم حذف الإجراء.')} />
        {edit ? <TextInput className="title-field" aria-label="اسم الإجراء" placeholder="مثل: استقبال عميل جديد" maxLength={80} value={current.title} onChange={(event) => change({ title: event.target.value })} /> : <h2 className="record-title">{current.title || 'إجراء بلا اسم'}</h2>}
        {current.steps.length > 0 && !edit && <Progress label="ما أنجزته" value={done} max={current.steps.length} />}
        {current.steps.length > 0 && (
          <ol className="list">
            {current.steps.map((step, index) => {
              const checked = current.checked.includes(step.id)
              const locked = data.inOrder && !checked && index > 0 && !current.checked.includes(current.steps[index - 1].id)
              return (
                <li className={`item${checked && !edit ? ' is-done' : ''}${locked && !edit ? ' is-locked' : ''}`} key={step.id}>
                  {edit ? <span className="rank-number">{num(index + 1)}</span> : <Check checked={checked} label={step.text} onChange={() => !locked && change((list) => tickStep(list, step.id))} />}
                  <span className="item-title grow">{step.text}</span>
                  {edit && (
                    <span className="rank-tools">
                      <IconAction label={`ارفع ${step.text}`} disabled={index === 0} onClick={() => change((list) => ({ steps: moveStep(list.steps, index, -1) }))}><ChevronUpIcon size={18} /></IconAction>
                      <IconAction label={`أنزل ${step.text}`} disabled={index === current.steps.length - 1} onClick={() => change((list) => ({ steps: moveStep(list.steps, index, 1) }))}><ChevronDownIcon size={18} /></IconAction>
                      <IconAction label={`حذف ${step.text}`} onClick={() => change((list) => ({ steps: list.steps.filter((other) => other.id !== step.id), checked: list.checked.filter((id) => id !== step.id) }))}><CloseIcon size={18} /></IconAction>
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        )}
        {edit && <QuickAdd id="checklists" label="خطوة جديدة" onAdd={(text) => change((list) => ({ steps: [...list.steps, { id: newId(), text }] }))} />}
        {complete && !edit && <div className="notice"><p className="grow">اكتمل الإجراء.</p></div>}
        <div className="wrap">
          {current.steps.length > 0 && <Button kind={edit ? 'primary' : 'ghost'} onClick={() => setEditing(!edit)}>{edit ? 'تم' : 'عدّل الخطوات'}</Button>}
          {!edit && done > 0 && <Button kind={complete ? 'primary' : 'ghost'} onClick={() => change({ checked: [] })}><RefreshIcon size={18} />ابدأ من جديد</Button>}
        </div>
      </div>
    )
  }

  return (
    <div className="tool-body stack">
      {records.items.length === 0 ? (
        <Empty title="لا تنسَ خطوة مرة أخرى" text="اكتب خطوات العمل الذي تكرره مرة واحدة، ثم اتبعها كل مرة." />
      ) : (
        <div className="note-grid">
          {records.items.map((list) => (
            <RecordCard key={list.id} title={list.title || 'إجراء بلا اسم'} badge={list.checked.length ? `${list.checked.length} من ${list.steps.length}` : undefined} meta={list.runs.length ? `آخر مرة ${relativeDay(toDay(new Date(list.runs.at(-1))))}` : countOf(list.steps.length, WORDS.step)} onOpen={() => records.open(list.id)} />
          ))}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="الخطوات بالترتيب فقط" hint="لا تفتح خطوة قبل إنجاز ما قبلها"><Toggle label="الخطوات بالترتيب فقط" checked={data.inOrder} onChange={(inOrder) => update({ inOrder })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'الإجراءات', value: items.length }, { label: 'مرات الإكمال', value: items.reduce((sum, list) => sum + list.runs.length, 0) }]} />
      <Section title="الأكثر استخداماً"><div className="card">{items.length ? <Ranks label="مرات إكمال كل إجراء" data={items.map((list) => ({ key: list.id, label: list.title || 'إجراء بلا اسم', value: list.runs.length })).sort((a, b) => b.value - a.value).slice(0, 8)} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const active = data.items.find((list) => list.checked.length && list.checked.length < list.steps.length)
  if (active) return <div className="home-line"><span>{active.title || 'إجراء بلا اسم'}</span><strong>{num(active.checked.length)} من {num(active.steps.length)}</strong></div>
  return <p className="muted">{data.items.length ? 'لا إجراء مفتوح الآن.' : 'لم تكتب أي إجراء بعد.'}</p>
}

import { useState } from 'react'
import { BackIcon, ChevronStartIcon } from '../../components/Icons.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Check, Field, IconAction, Section, Stats as StatTiles, TextArea, WeekdayPicker } from '../../components/ui.jsx'
import { addDays, atTime, startOfWeek, useDates, weekdayName, weekdayOf } from '../../core/dates.js'
import { isPhoneApp } from '../../core/phone.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'
import { DATA as TASKS, groupTasks } from '../tasks/logic.js'

// weeks: { [أول يوم في الأسبوع]: { steps: [ما أُنجز], went, stuck, learned, next, doneAt } }
export const DATA = { key: 'tool:weekly', defaults: { weeks: {}, remind: true, day: 4, time: '14:00', setAt: 0 } }

const STEPS = [
  { id: 'inbox', text: 'أفرغ ما في رأسك وبريدك من أشياء معلقة' },
  { id: 'tasks', text: 'مرّ على مهامك، واحذف ما لم يعد يلزمك' },
  { id: 'waiting', text: 'تابع من تنتظر ردهم' },
  { id: 'calendar', text: 'انظر إلى مواعيد الأسبوعين القادمين' },
  { id: 'projects', text: 'تأكد أن لكل مشروع خطوة تالية' },
]
const QUESTIONS = [
  { id: 'went', label: 'ما الذي سار جيداً؟' },
  { id: 'stuck', label: 'ما الذي تعثر؟ ولماذا؟' },
  { id: 'learned', label: 'ماذا ستغيّر؟' },
  { id: 'next', label: 'أهم ثلاثة أشياء للأسبوع القادم' },
]
const BLANK = { steps: [], went: '', stuck: '', learned: '', next: '', doneAt: null }

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ time }, days) => days.map((day) => atTime(day, time))

export function alerts({ remind, day, time, weeks, setAt }, now) {
  if (!remind) return []
  const date = new Date(now)
  const today = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const at = atTime(today, time)
  if (weekdayOf(today) !== day || now < at || at < setAt) return []
  if (Object.values(weeks).some((week) => week.doneAt >= atTime(addDays(today, -3)))) return []
  return [{ id: `weekly:${today}`, at, title: 'وقت مراجعة الأسبوع', text: 'نصف ساعة ترتب لك الأسبوع القادم.' }]
}

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const [tasks] = useToolData(TASKS.key, TASKS.defaults)
  const { today, weekStart, formatDay } = useDates()
  const current = startOfWeek(today, weekStart)
  const [start, setStart] = useState(current)
  useToolAdd(() => setStart(current))
  if (!ready) return null

  const week = { ...BLANK, ...data.weeks[start] }
  const before = data.weeks[addDays(start, -7)]
  const change = (patch) => update((state) => ({ weeks: { ...state.weeks, [start]: { ...BLANK, ...state.weeks[start], ...patch } } }))
  const done = tasks.items.filter((item) => item.doneAt >= atTime(start) && item.doneAt < atTime(addDays(start, 7)))
  const late = groupTasks(tasks.items, today).late.length

  return (
    <div className="tool-body stack">
      <div className="month-nav">
        <IconAction label="الأسبوع السابق" onClick={() => setStart(addDays(start, -7))}><BackIcon size={22} /></IconAction>
        <h2>{start === current ? 'هذا الأسبوع' : `أسبوع ${formatDay(start)}`}</h2>
        <IconAction label="الأسبوع التالي" disabled={start >= current} onClick={() => setStart(addDays(start, 7))}><ChevronStartIcon size={22} /></IconAction>
      </div>
      <StatTiles items={[{ label: 'مهام أنجزتها', value: done.length }, ...(start === current ? [{ label: 'متأخرة الآن', value: late }] : [])]} />
      {before?.next?.trim() && <div className="notice"><p className="grow keep-lines"><strong>أردت لهذا الأسبوع:</strong>{'\n'}{before.next}</p></div>}
      <Section title="مرّ على هذه" count={`${week.steps.length}/${STEPS.length}`}>
        <ul className="list">
          {STEPS.map((step) => {
            const checked = week.steps.includes(step.id)
            return (
              <li className={`item${checked ? ' is-done' : ''}`} key={step.id}>
                <Check checked={checked} label={step.text} onChange={() => change({ steps: checked ? week.steps.filter((id) => id !== step.id) : [...week.steps, step.id] })} />
                <span className="item-title">{step.text}</span>
              </li>
            )
          })}
        </ul>
      </Section>
      {QUESTIONS.map((question) => (
        <Field key={question.id} label={question.label}><TextArea value={week[question.id]} onChange={(event) => change({ [question.id]: event.target.value })} /></Field>
      ))}
      {week.doneAt ? <p className="muted">أنهيت مراجعة هذا الأسبوع. يمكنك تعديلها متى شئت.</p> : <Button onClick={() => change({ doneAt: Date.now() })}>أنهيت المراجعة</Button>}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  const change = (patch) => update({ ...patch, setAt: Date.now() })
  return (
    <>
      <ToolSetting label="ذكّرني كل أسبوع" hint={isPhoneApp() ? undefined : 'وساعد مفتوح'}><Toggle label="ذكّرني كل أسبوع" checked={data.remind} onChange={(remind) => change({ remind })} /></ToolSetting>
      {data.remind && (
        <>
          <ToolSetting label="يوم المراجعة" hint={weekdayName(data.day)}>
            <WeekdayPicker value={[data.day]} onChange={(days) => { const day = days.find((value) => value !== data.day); if (day !== undefined) change({ day }) }} />
          </ToolSetting>
          <ToolSetting label="وقتها"><input type="time" className="field" aria-label="وقت المراجعة" value={data.time} onChange={(event) => event.target.value && change({ time: event.target.value })} /></ToolSetting>
        </>
      )}
    </>
  )
}

export function Stats() {
  const [{ weeks }] = useToolData(DATA.key, DATA.defaults)
  const { formatDay } = useDates()
  const done = Object.entries(weeks).filter(([, week]) => week.doneAt).sort(([a], [b]) => b.localeCompare(a))
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'مراجعات أكملتها', value: done.length }]} />
      <Section title="ما تعلمته">
        {done.some(([, week]) => week.learned.trim()) ? <ul className="list">{done.filter(([, week]) => week.learned.trim()).slice(0, 12).map(([start, week]) => <li className="item is-stacked" key={start}><span className="muted">أسبوع {formatDay(start)}</span><span className="keep-lines">{week.learned}</span></li>)}</ul> : <p className="muted">لا شيء هنا بعد.</p>}
      </Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today, weekStart } = useDates()
  if (!ready) return null
  const start = startOfWeek(today, weekStart)
  const plan = data.weeks[addDays(start, -7)]?.next?.trim()
  if (plan) return <p className="keep-lines">{plan}</p>
  return <p className="muted">{data.weeks[start]?.doneAt ? 'راجعت هذا الأسبوع.' : 'لم تراجع هذا الأسبوع بعد.'}</p>
}

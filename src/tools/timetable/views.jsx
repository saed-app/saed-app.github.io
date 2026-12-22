import { useState } from 'react'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Empty, Field, FormSheet, Section, Stats as StatTiles, TextInput, WeekdayPicker } from '../../components/ui.jsx'
import { formatTime, shortWeekday, useDates, WEEK_DAYS, weekdayName, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, formatNumber, WORDS } from '../../core/words.js'

// items: { id, title, place, days: [0 الأحد … 6 السبت], from, to }
export const DATA = { key: 'tool:timetable', defaults: { items: [], days: [0, 1, 2, 3, 4] } }

const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
export const onWeekday = (items, day) => items.filter((item) => item.days.includes(day)).sort((a, b) => a.from.localeCompare(b.from))
export const minutesOf = (items, day) => onWeekday(items, day).reduce((sum, item) => sum + minutes(item.to) - minutes(item.from), 0)

// الساعة لا تنفصل عن ص أو م في العمود الضيق
const hour = (time) => formatTime(time).replace(' ', '\u00a0')
const inOrder = (weekStart) => Array.from({ length: 7 }, (_, index) => (Math.max(0, WEEK_DAYS.indexOf(weekStart)) + index) % 7)

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('timetable')
  const { today, weekStart } = useDates()
  const now = weekdayOf(today)
  const [picked, setPicked] = useState(null)
  // يوم فيه شيء يظهر ولو لم يكن من أيام العمل
  const days = inOrder(weekStart).filter((day) => data.days.includes(day) || onWeekday(data.items, day).length > 0)
  const selected = days.includes(picked) ? picked : days.includes(now) ? now : days[0]
  const create = () => open({ id: null, title: '', place: '', days: selected === undefined ? [] : [selected], from: '09:00', to: '10:00' })
  useToolAdd(create)
  if (!ready) return null
  const wrongTime = draft && draft.to <= draft.from

  return (
    <div className="tool-body stack">
      {data.items.length === 0 && <Empty title="أسبوعك الثابت" text="أضف ما يتكرر كل أسبوع مرة واحدة، واختر أيامه." action="أضف إلى الجدول" onAction={create} />}
      <div className="week-days"><ToolChoice label="اليوم" options={days.map((day) => ({ value: day, label: weekdayName(day) }))} value={selected} onChange={setPicked} /></div>
      <div className="week-grid" style={{ '--count': days.length }}>
        {days.map((day) => {
          const list = onWeekday(data.items, day)
          return (
            <section key={day} className={`week-day${day === selected ? ' is-selected' : ''}${day === now ? ' is-today' : ''}`} aria-label={weekdayName(day)}>
              <h2>{weekdayName(day)}</h2>
              {list.length === 0 && <p className="muted">لا شيء.</p>}
              {list.map((item) => (
                <button type="button" className="week-item pressable" key={item.id} onClick={() => open(item)}>
                  <strong>{item.title}</strong>
                  <span>{hour(item.from)} – {hour(item.to)}</span>
                  {item.place && <span>{item.place}</span>}
                </button>
              ))}
            </section>
          )
        })}
      </div>
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل' : 'إضافة إلى الجدول'}
          draft={draft}
          canSave={Boolean(draft.title.trim()) && draft.days.length > 0 && !wrongTime}
          onClose={close}
          onSave={() => {
            const item = { ...draft, title: draft.title.trim(), place: draft.place.trim() }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId() }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف من الجدول.'); close() } : undefined}
        >
          <Field label="ماذا؟"><TextInput data-autofocus placeholder="اجتماع الفريق" maxLength={80} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <Field label="أيامه" group><WeekdayPicker value={draft.days} onChange={(value) => patch({ days: value })} /></Field>
          <Field label="الوقت" group hint={wrongTime ? 'وقت النهاية قبل البداية.' : undefined}>
            <div className="time-range">
              <input type="time" className="field" aria-label="من" value={draft.from} onChange={(event) => event.target.value && patch({ from: event.target.value })} />
              <span>إلى</span>
              <input type="time" className="field" aria-label="إلى" value={draft.to} onChange={(event) => event.target.value && patch({ to: event.target.value })} />
            </div>
          </Field>
          <Field label="المكان"><TextInput placeholder="اختياري" maxLength={80} value={draft.place} onChange={(event) => patch({ place: event.target.value })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="أيام عملك" wide><WeekdayPicker value={data.days} onChange={(days) => days.length && update({ days })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today, weekStart } = useDates()
  const days = inOrder(weekStart).map((day) => ({ key: day, value: minutesOf(items, day) / 60, label: shortWeekday(day), highlight: day === weekdayOf(today) }))
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'ساعات الأسبوع', value: formatNumber(days.reduce((sum, day) => sum + day.value, 0)) }, { label: 'ما في الجدول', value: items.length }]} />
      <Section title="الساعات كل يوم"><div className="card"><Bars label="ساعات الجدول حسب اليوم" format={formatNumber} data={days} /></div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const date = new Date()
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  const left = onWeekday(data.items, weekdayOf(today)).filter((item) => item.to > time)
  if (!left.length) return <p className="muted">لا شيء باقٍ في جدول اليوم.</p>
  return <><div className="home-line"><span>{left[0].title}</span><span className="muted">{formatTime(left[0].from)}</span></div>{left.length > 1 && <p className="muted">وبعدها {countOf(left.length - 1, WORDS.block)}</p>}</>
}

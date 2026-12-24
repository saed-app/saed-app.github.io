import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { LocationIcon, PlusIcon } from '../../components/Icons.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, DayPicker, Empty, Field, FormSheet, IconAction, MonthNav, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { addMonths, firstOfMonth, formatMonthName, formatTime, monthGrid, monthKey, shortWeekday, useDates, WEEK_DAYS } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { BEFORE, DATA, emptyAppointment, onDay, saveAppointment, upcoming } from './logic.js'

const useAppointments = () => useToolData(DATA.key, DATA.defaults)

function AppointmentList({ items, onOpen, showDay, relativeDay }) {
  return (
    <ul className="list">
      {items.map((item) => (
        <li className="item" key={item.id}>
          <span className="chip is-accent">{formatTime(item.time)}</span>
          <button type="button" className="item-main" onClick={() => onOpen(item)}>
            <span className="item-title">{item.title}</span>
            {(showDay || item.place) && (
              <span className="item-meta">
                {showDay && <span>{relativeDay(item.day)}</span>}
                {item.place && <span><LocationIcon size={15} /> {item.place}</span>}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Calendar({ items, month, setMonth, selected, onSelect, today, weekStart, formatDay }) {
  const first = Math.max(0, WEEK_DAYS.indexOf(weekStart))
  return (
    <div className="stack-s">
      <MonthNav month={month} onChange={setMonth} />
      <div className="calendar">
        {Array.from({ length: 7 }, (_, index) => <span className="calendar-name" key={index}>{shortWeekday((first + index) % 7)}</span>)}
        {monthGrid(month, weekStart).map((day, index) =>
          day ? (
            <button
              key={day}
              type="button"
              className={`calendar-day${day === today ? ' is-today' : ''}${day === selected ? ' is-selected' : ''}`}
              aria-pressed={day === selected}
              aria-label={`${formatDay(day)}، ${onDay(items, day).length ? countOf(onDay(items, day).length, WORDS.appointment) : 'لا مواعيد'}`}
              onClick={() => onSelect(day)}
            >
              {num(Number(day.slice(8)))}
              <span className={`calendar-dot${onDay(items, day).length ? ' is-on' : ''}`} />
            </button>
          ) : (
            <span key={`empty-${index}`} />
          ),
        )}
      </div>
    </div>
  )
}

export function Page() {
  const [data, update, ready] = useAppointments()
  const { today, weekStart, relativeDay, formatDay } = useDates()
  const { draft, open, patch, close } = useDraft('appointments')
  const [month, setMonth] = useState(firstOfMonth(today))
  const [selected, setSelected] = useState(today)
  const create = () => open(emptyAppointment(selected < today ? today : selected, data.before))
  useToolAdd(create)
  if (!ready) return null

  const edit = ({ id, title, day, time, place, note, before }) => open({ id, title, day, time, place, note, before })
  const dayItems = onDay(data.items, selected)
  const next = upcoming(data.items, Date.now()).filter((item) => item.day !== selected).slice(0, 8)

  return (
    <div className="tool-body">
      <div className="split">
        <Calendar items={data.items} month={month} setMonth={setMonth} selected={selected} onSelect={setSelected} today={today} weekStart={weekStart} formatDay={formatDay} />
        <div className="stack">
          {data.items.length === 0 ? (
            <Empty title="لا مواعيد بعد" text="أضف الموعد ومكانه، ونذكّرك قبله." />
          ) : (
            <>
              <Section title={relativeDay(selected)} action={<IconAction label="موعد جديد في هذا اليوم" onClick={create}><PlusIcon size={22} /></IconAction>}>
                {dayItems.length ? <AppointmentList items={dayItems} onOpen={edit} /> : <p className="task-none">لا مواعيد في هذا اليوم.</p>}
              </Section>
              {next.length > 0 && <Section title="القادمة"><AppointmentList items={next} onOpen={edit} showDay relativeDay={relativeDay} /></Section>}
            </>
          )}
        </div>
      </div>

      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الموعد' : 'موعد جديد'}
          draft={draft}
          canSave={Boolean(draft.title.trim())}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الموعد.'); close() } : undefined}
          onSave={() => {
            update((state) => ({ items: saveAppointment(state.items, draft) }))
            setSelected(draft.day)
            setMonth(firstOfMonth(draft.day))
            close()
          }}
        >
          <Field label="الموعد">
            <TextInput data-autofocus placeholder="مثل: طبيب الأسنان" maxLength={120} value={draft.title} onChange={(event) => patch({ title: event.target.value })} />
          </Field>
          <DayPicker label="اليوم" value={draft.day} onChange={(day) => patch({ day })} />
          <Field label="الساعة">
            <input type="time" className="field" value={draft.time} onChange={(event) => event.target.value && patch({ time: event.target.value })} />
          </Field>
          <Field label="المكان">
            <TextInput placeholder="اختياري" maxLength={120} value={draft.place} onChange={(event) => patch({ place: event.target.value })} />
          </Field>
          <Field label="ذكّرني" group>
            <ToolChoice label="وقت التذكير" options={BEFORE} value={draft.before} onChange={(before) => patch({ before })} />
          </Field>
          <Field label="تفاصيل">
            <TextArea placeholder="اختياري" value={draft.note} onChange={(event) => patch({ note: event.target.value })} />
          </Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useAppointments()
  return (
    <ToolSetting label="التذكير المعتاد" hint="للمواعيد الجديدة" wide>
      <ToolChoice label="التذكير المعتاد" options={BEFORE} value={data.before} onChange={(before) => update({ before })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useAppointments()
  const { today } = useDates()
  const months = [-2, -1, 0, 1, 2, 3].map((shift) => addMonths(firstOfMonth(today), shift))
  const count = (month) => data.items.filter((item) => monthKey(item.day) === monthKey(month)).length
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'اليوم', value: onDay(data.items, today).length }, { label: 'هذا الشهر', value: count(today) }, { label: 'القادمة', value: upcoming(data.items, Date.now()).length }]} />
      <Section title="حسب الشهر">
        <div className="card"><Bars label="المواعيد حسب الشهر" data={months.map((month) => ({ key: month, value: count(month), label: formatMonthName(month), highlight: monthKey(month) === monthKey(today) }))} /></div>
      </Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useAppointments()
  const { today } = useDates()
  if (!ready) return null
  const next = upcoming(data.items, Date.now()).filter((item) => item.day === today)
  if (next.length === 0) return <p className="muted">لا مواعيد اليوم.</p>
  return (
    <ul className="stack-s">
      {next.map((item) => (
        <li key={item.id}>
          <span className="item-title">{item.title}</span>
          <span className="item-meta">{formatTime(item.time)}{item.place && `، ${item.place}`}</span>
        </li>
      ))}
    </ul>
  )
}

// أقرب موعد
export function useHeadline() {
  const [data] = useAppointments()
  const { relativeDay } = useDates()
  const [next] = upcoming(data.items, Date.now())
  return next ? { big: `${relativeDay(next.day)} ${formatTime(next.time)}`, note: next.title } : null
}

export const todayCount = ({ items }, today) => [upcoming(items, Date.now()).filter((item) => item.day === today).length, 'appointment']

import { useState } from 'react'
import { BackIcon, ChevronStartIcon } from '../../components/Icons.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, IconAction, SearchField, Section, Stats as StatTiles, TextArea } from '../../components/ui.jsx'
import { addDays, addMonths, firstOfMonth, formatMonthName, monthKey, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'

// days: { [اليوم]: النص }
export const DATA = { key: 'tool:journal', defaults: { days: {}, ask: true } }

const QUESTIONS = ['ما أهم ما حدث اليوم؟', 'ما الذي أخذ وقتاً أكثر مما توقعت؟', 'ماذا تعلمت اليوم؟', 'من ساعدك اليوم؟', 'ما القرار الذي اتخذته ولماذا؟', 'ما الذي أجلته؟', 'لو أعدت اليوم، ماذا تغيّر؟']

export const written = (days) => Object.entries(days).filter(([, text]) => text.trim()).sort(([a], [b]) => b.localeCompare(a))

export function writtenStreak(days, today) {
  let day = days[today]?.trim() ? today : addDays(today, -1)
  let count = 0
  while (days[day]?.trim()) {
    count += 1
    day = addDays(day, -1)
  }
  return count
}

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { today, relativeDay, formatDay } = useDates()
  const [day, setDay] = useState(today)
  const [query, setQuery] = useState('')
  useToolAdd(() => { setDay(today); setTimeout(() => document.getElementById('journal-text')?.focus()) })
  if (!ready) return null
  const all = written(data.days)
  const found = all.filter(([key, text]) => key !== day && text.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 30)

  return (
    <div className="tool-body stack">
      <div className="month-nav">
        <IconAction label="اليوم السابق" onClick={() => setDay(addDays(day, -1))}><BackIcon size={22} /></IconAction>
        <h2>{relativeDay(day)}{relativeDay(day) !== formatDay(day) && <span className="nav-hint">{formatDay(day)}</span>}</h2>
        <IconAction label="اليوم التالي" disabled={day >= today} onClick={() => setDay(addDays(day, 1))}><ChevronStartIcon size={22} /></IconAction>
      </div>
      <TextArea id="journal-text" minRows={8} aria-label="يومياتك" placeholder={data.ask ? QUESTIONS[weekdayOf(day)] : 'اكتب ما تريد'} value={data.days[day] ?? ''} onChange={(event) => update((state) => ({ days: { ...state.days, [day]: event.target.value } }))} />
      <p className="muted">يُحفظ وأنت تكتب.</p>
      {all.some(([key]) => key !== day) && (
        <Section title="أيام سابقة">
          <div className="stack-s">
            <SearchField label="ابحث في يومياتك" value={query} onChange={setQuery} />
            {found.length === 0 ? <p className="muted">لم نجد هذا في يومياتك.</p> : (
              <ul className="list">
                {found.map(([key, text]) => (
                  <li key={key}>
                    <button type="button" className="item is-stacked" onClick={() => { setDay(key); window.scrollTo({ top: 0 }) }}>
                      <strong>{relativeDay(key)}</strong>
                      <span className="muted">{text.trim().length > 120 ? `${text.trim().slice(0, 120)}…` : text.trim()}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="اقترح سؤالاً كل يوم" hint="يظهر قبل أن تبدأ الكتابة"><Toggle label="اقترح سؤالاً كل يوم" checked={data.ask} onChange={(ask) => update({ ask })} /></ToolSetting>
}

export function Stats() {
  const [{ days }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const all = written(days)
  const months = [-3, -2, -1, 0].map((shift) => addMonths(firstOfMonth(today), shift))
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'أيام متتالية', value: writtenStreak(days, today) }, { label: 'كل الأيام التي كتبتها', value: all.length }]} />
      <Section title="حسب الشهر"><div className="card"><Bars label="الأيام المكتوبة كل شهر" data={months.map((month) => ({ key: month, value: all.filter(([day]) => monthKey(day) === monthKey(month)).length, label: formatMonthName(month), highlight: monthKey(month) === monthKey(today) }))} /></div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const text = data.days[today]?.trim()
  return <p className={text ? '' : 'muted'}>{text ? (text.length > 90 ? `${text.slice(0, 90)}…` : text) : 'لم تكتب اليوم بعد.'}</p>
}

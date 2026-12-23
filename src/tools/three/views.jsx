import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Check, Section, Stats as StatTiles, Stepper, TextInput } from '../../components/ui.jsx'
import { formatMonth, monthKey, startOfWeek, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'

// sets: { 'day:2026-12-22': [{ text, done }] } ومثلها week و month و year
export const DATA = { key: 'tool:three', defaults: { sets: {}, count: 3, focus: 'day' } }

const LEVELS = [
  { value: 'day', label: 'اليوم', hint: 'ما الذي يجعل يومك ناجحاً؟' },
  { value: 'week', label: 'الأسبوع', hint: 'ما الذي تريد أن ينتهي مع آخر الأسبوع؟' },
  { value: 'month', label: 'الشهر', hint: 'ما الذي سيتغير بعد شهر؟' },
  { value: 'year', label: 'السنة', hint: 'أين تريد أن تكون آخر السنة؟' },
]

export function periodKey(level, today, weekStart) {
  if (level === 'week') return `week:${startOfWeek(today, weekStart)}`
  if (level === 'month') return `month:${monthKey(today)}`
  if (level === 'year') return `year:${today.slice(0, 4)}`
  return `day:${today}`
}

const EMPTY = { text: '', done: false }

function useThree() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { today, weekStart } = useDates()
  const keyOf = (level) => periodKey(level, today, weekStart)
  const rowsOf = (level) => {
    const saved = data.sets[keyOf(level)] ?? []
    // تقليل العدد لا يخفي ما كُتب
    const size = Math.max(data.count, saved.findLastIndex((row) => row.text) + 1)
    return Array.from({ length: size }, (_, index) => saved[index] ?? EMPTY)
  }
  function change(level, index, patch) {
    update((state) => {
      const rows = [...(state.sets[keyOf(level)] ?? [])]
      while (rows.length <= index) rows.push(EMPTY)
      rows[index] = { ...rows[index], ...patch }
      return { sets: { ...state.sets, [keyOf(level)]: rows } }
    })
  }
  return { data, update, ready, today, rowsOf, change }
}

export function Page() {
  const { data, update, ready, today, rowsOf, change } = useThree()
  useToolAdd(() => (document.querySelector('.three-input:placeholder-shown') ?? [...document.querySelectorAll('.three-input')].at(-1))?.focus())
  if (!ready) return null
  const level = LEVELS.find((item) => item.value === data.focus)
  const above = LEVELS[LEVELS.indexOf(level) + 1]
  const upper = above ? rowsOf(above.value).filter((row) => row.text.trim()) : []
  const title = level.value === 'month' ? formatMonth(today) : level.value === 'year' ? `سنة ${today.slice(0, 4)}` : level.value === 'week' ? 'هذا الأسبوع' : 'اليوم'

  return (
    <div className="tool-body stack">
      <ToolChoice label="المدى" options={LEVELS} value={data.focus} onChange={(focus) => update({ focus })} />
      {upper.length > 0 && (
        <div className="notice">
          <p className="grow"><strong>تخدم {above.label}:</strong> {upper.map((row) => row.text).join('، ')}</p>
        </div>
      )}
      <Section title={title}>
        <p className="muted">{level.hint}</p>
        <ol className="three">
          {rowsOf(level.value).map((row, index) => (
            <li key={index} className={row.done ? 'is-done' : ''}>
              <span className="three-number" aria-hidden="true">{index + 1}</span>
              <TextInput className="three-input" aria-label={`النتيجة ${index + 1}`} placeholder="نتيجة، لا مهمة" maxLength={120} value={row.text} onChange={(event) => change(level.value, index, { text: event.target.value, ...(event.target.value ? {} : { done: false }) })} />
              {row.text.trim() && <Check checked={row.done} label={`تحققت: ${row.text}`} onChange={(done) => change(level.value, index, { done })} />}
            </li>
          ))}
        </ol>
      </Section>
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="عدد النتائج" hint="الأصل ثلاث"><Stepper label="عدد النتائج" min={1} max={5} value={data.count} onChange={(count) => update({ count })} /></ToolSetting>
}

export function Stats() {
  const [{ sets }] = useToolData(DATA.key, DATA.defaults)
  return (
    <StatTiles
      items={LEVELS.map(({ value, label }) => {
        const rows = Object.entries(sets).filter(([key]) => key.startsWith(`${value}:`)).flatMap(([, list]) => list).filter((row) => row.text.trim())
        return { label: `نتائج ${label}`, value: rows.filter((row) => row.done).length, hint: `تحققت من ${rows.length}` }
      })}
    />
  )
}

export function Home() {
  const { ready, rowsOf, change } = useThree()
  if (!ready) return null
  const rows = rowsOf('day').map((row, index) => ({ ...row, index })).filter((row) => row.text.trim())
  if (!rows.length) return <p className="muted">لم تكتب نتائج اليوم بعد.</p>
  return <ul>{rows.map((row) => <li className={`item${row.done ? ' is-done' : ''}`} key={row.index}><Check checked={row.done} label={`تحققت: ${row.text}`} onChange={(done) => change('day', row.index, { done })} /><span className="item-title">{row.text}</span></li>)}</ul>
}

import { useState } from 'react'
import { ChevronStartIcon } from '../../components/Icons.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { atTime, formatTime, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useInterval, useToolData } from '../../core/toolData.js'
import { countAfter, WORDS } from '../../core/words.js'

// log: { [اليوم]: { [الساعة]: من 1 إلى 5 } }
export const DATA = { key: 'tool:prime', defaults: { log: {}, start: 8, end: 20, remind: false, remindSince: 0 } }

const LEVELS = [
  { value: 1, label: 'متعب' },
  { value: 2, label: 'فاتر' },
  { value: 3, label: 'عادي' },
  { value: 4, label: 'نشيط' },
  { value: 5, label: 'في قمتي' },
]
const NEEDED_DAYS = 3

const hourName = (hour) => formatTime(`${String(hour).padStart(2, '0')}:00`)

export function averages(log, start, end) {
  return Array.from({ length: end - start }, (_, index) => start + index).map((hour) => {
    const levels = Object.values(log).map((day) => day[hour]).filter(Boolean)
    return { hour, count: levels.length, value: levels.length ? levels.reduce((sum, level) => sum + level, 0) / levels.length : 0 }
  })
}

// أفضل ساعتين متتاليتين
export function bestWindow(rows) {
  let best = null
  for (let index = 0; index + 1 < rows.length; index += 1) {
    const [first, second] = [rows[index], rows[index + 1]]
    if (!first.count || !second.count) continue
    const value = (first.value + second.value) / 2
    if (!best || value > best.value) best = { from: first.hour, to: second.hour + 1, value }
  }
  return best
}

export function alerts({ remind, remindSince, start, end, log }, now) {
  if (!remind) return []
  const date = new Date(now)
  const hour = date.getHours()
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const at = atTime(day, `${String(hour).padStart(2, '0')}:00`)
  if (hour < start || hour >= end || at < remindSince || log[day]?.[hour]) return []
  return [{ id: `prime:${day}:${hour}`, at, title: 'كيف نشاطك الآن؟', text: 'سجّله في «ساعات نشاطك».' }]
}

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const [now, setNow] = useState(() => Date.now())
  const [showToday, setShowToday] = useState(false)
  useInterval(() => setNow(Date.now()), 30000)
  useToolAdd(() => document.getElementById('prime-now')?.scrollIntoView({ block: 'center' }))
  if (!ready) return null

  const hour = new Date(now).getHours()
  const mine = data.log[today] ?? {}
  const set = (at, level) => update((state) => ({ log: { ...state.log, [today]: { ...state.log[today], [at]: level } } }))
  const rows = averages(data.log, data.start, data.end)
  const days = Object.keys(data.log).length
  const best = days >= NEEDED_DAYS ? bestWindow(rows) : null
  const earlier = rows.map((row) => row.hour).filter((at) => at < hour)

  return (
    <div className="tool-body stack">
      <section className="hero-card" id="prime-now">
        <h2>كيف نشاطك الآن؟</h2>
        <p>{hourName(hour)}</p>
        <ToolChoice label="نشاطك الآن" options={LEVELS} value={mine[hour] ?? null} onChange={(level) => set(hour, level)} />
      </section>

      {best ? (
        <section className="hero-card is-accent">
          <span className="chip">أفضل وقت لأصعب عملك</span>
          <h2 className="hero-title">{hourName(best.from)} – {hourName(best.to % 24)}</h2>
          <p>من تسجيلك في {countAfter(days, WORDS.day)}. كلما سجلت أكثر صار أدق.</p>
        </section>
      ) : (
        <p className="muted">سجّل نشاطك عدة مرات في اليوم. بعد {countAfter(NEEDED_DAYS, WORDS.day)} تظهر أفضل ساعاتك.</p>
      )}

      {rows.some((row) => row.count) && (
        <Section title="نشاطك خلال اليوم">
          <ul className="card energy">
            {rows.map((row) => (
              <li key={row.hour} className={best && row.hour >= best.from && row.hour < best.to ? 'is-best' : ''}>
                <span>{hourName(row.hour)}</span>
                <span className="energy-track" aria-hidden="true"><span style={{ width: `${(row.value / 5) * 100}%` }} /></span>
                <span className="muted">{row.count ? LEVELS[Math.round(row.value) - 1].label : '—'}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {earlier.length > 0 && (
        <section>
          <button type="button" className="fold" aria-expanded={showToday} onClick={() => setShowToday(!showToday)}>أكمل ساعات اليوم الماضية<ChevronStartIcon size={20} /></button>
          {showToday && (
            <div className="card stack">
              {earlier.map((at) => (
                <div className="form-field" key={at}>
                  <span className="form-label">{hourName(at)}</span>
                  <ToolChoice label={`نشاطك ${hourName(at)}`} options={LEVELS} value={mine[at] ?? null} onChange={(level) => set(at, level)} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  const label = (hour) => (hour === 24 ? 'منتصف الليل' : hourName(hour))
  return (
    <>
      <ToolSetting label="من ساعة"><Stepper label="من ساعة" min={0} max={data.end - 2} format={label} value={data.start} onChange={(start) => update({ start })} /></ToolSetting>
      <ToolSetting label="إلى ساعة"><Stepper label="إلى ساعة" min={data.start + 2} max={24} format={label} value={data.end} onChange={(end) => update({ end })} /></ToolSetting>
      <ToolSetting label="اسألني كل ساعة" hint="وساعد مفتوح"><Toggle label="اسألني كل ساعة" checked={data.remind} onChange={(remind) => update({ remind, remindSince: Date.now() })} /></ToolSetting>
    </>
  )
}

export function Stats() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const rows = averages(data.log, data.start, data.end).filter((row) => row.count)
  const sorted = [...rows].sort((a, b) => b.value - a.value)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'أيام سجلتها', value: Object.keys(data.log).length },
          { label: 'أنشط ساعة', value: sorted.length ? hourName(sorted[0].hour) : '—' },
          { label: 'أهدأ ساعة', value: sorted.length > 1 ? hourName(sorted.at(-1).hour) : '—' },
        ]}
      />
      <p className="muted">ضع أصعب عملك في ساعتك الأنشط، والرسائل والمتابعة في الأهدأ.</p>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const best = Object.keys(data.log).length >= NEEDED_DAYS ? bestWindow(averages(data.log, data.start, data.end)) : null
  return best ? <div className="home-line"><span>أفضل وقتك</span><strong>{hourName(best.from)} – {hourName(best.to % 24)}</strong></div> : <p className="muted">سجّل نشاطك لتعرف أفضل ساعاتك.</p>
}

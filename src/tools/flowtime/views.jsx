import { useState } from 'react'
import { TimerDial, useWakeLock } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Field, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { clock, lastDays, minutesOn, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, useInterval, useToolData } from '../../core/toolData.js'
import { countAfter, countOf, WORDS } from '../../core/words.js'

// phase: null قبل البدء، ثم work بوقت مفتوح، ثم break راحة على قدر العمل
export const DATA = { key: 'tool:flowtime', defaults: { topic: '', phase: null, startedAt: null, breakMs: 0, cuts: 0, part: 5, sessions: [] } }

export const breakFor = (ms, part) => Math.max(1, Math.round(ms / 60000 / part)) * 60000

export function endWork(data, now) {
  const ms = now - data.startedAt
  const minutes = Math.round(ms / 60000)
  if (minutes < 1) return { phase: null, startedAt: null, cuts: 0 }
  const session = { id: newId(), at: now, minutes, topic: data.topic.trim(), cuts: data.cuts }
  return { phase: 'break', startedAt: now, breakMs: breakFor(ms, data.part), cuts: 0, sessions: [...data.sessions, session] }
}

export const alerts = ({ phase, startedAt, breakMs }) => (phase === 'break' ? [{ id: `flowtime:${startedAt}`, at: startedAt + breakMs, title: 'انتهت راحتك', text: 'ابدأ من جديد متى كنت جاهزاً.' }] : [])

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const [now, setNow] = useState(() => Date.now())
  const working = data.phase === 'work'
  useInterval(() => setNow(Date.now()), data.phase ? 250 : null)
  useWakeLock(working)
  const begin = () => {
    setNow(Date.now())
    update((state) => (state.phase === 'work' ? null : { phase: 'work', startedAt: Date.now(), cuts: 0 }))
  }
  useToolAdd(begin)
  if (!ready) return null

  const passed = data.phase ? Math.max(0, now - data.startedAt) : 0
  const resting = data.phase === 'break'
  const left = Math.max(0, data.breakMs - passed)

  return (
    <div className="tool-body center">
      {!working && !resting && (
        <div className="fit"><Field label="على ماذا ستعمل؟"><TextInput placeholder="اختياري" maxLength={120} value={data.topic} onChange={(event) => update({ topic: event.target.value })} /></Field></div>
      )}
      {working && data.topic.trim() && <h2>{data.topic}</h2>}
      <TimerDial
        ratio={resting ? left / data.breakMs : 1}
        time={clock(resting ? left : Math.floor(passed / 1000) * 1000)}
        caption={resting ? (left ? 'راحة' : 'انتهت الراحة') : working ? 'اعمل حتى تتعب' : 'بلا وقت محدد'}
      />
      <div className="wrap is-center">
        {working ? (
          <>
            <Button onClick={() => update((state) => endWork(state, Date.now()))}>تعبت، أريد راحة</Button>
            <Button kind="ghost" onClick={() => update((state) => ({ cuts: state.cuts + 1 }))}>قاطعني شيء{data.cuts > 0 && <span className="chip">{data.cuts}</span>}</Button>
          </>
        ) : (
          <>
            <Button onClick={begin}>{resting ? 'عدت للعمل' : 'ابدأ'}</Button>
            {resting && <Button kind="ghost" onClick={() => update({ phase: null, startedAt: null })}>يكفي الآن</Button>}
          </>
        )}
      </div>
      {working && <p className="muted">راحتك حتى الآن {countOf(breakFor(passed, data.part) / 60000, WORDS.minute)}.</p>}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <ToolSetting label="طول الراحة" hint="مقارنة بمدة عملك">
      <ToolChoice label="طول الراحة" options={[{ value: 3, label: 'الثلث' }, { value: 4, label: 'الربع' }, { value: 5, label: 'الخُمس' }, { value: 6, label: 'السدس' }]} value={data.part} onChange={(part) => update({ part })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [{ sessions }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const total = sessions.reduce((sum, item) => sum + item.minutes, 0)
  const cuts = sessions.reduce((sum, item) => sum + item.cuts, 0)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'أطول جلسة', value: Math.max(0, ...sessions.map((item) => item.minutes)), hint: 'بالدقائق' },
          { label: 'معدل الجلسة', value: sessions.length ? Math.round(total / sessions.length) : 0, hint: 'بالدقائق' },
          { label: 'المقاطعات', value: cuts },
          { label: 'الجلسات', value: sessions.length },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card"><Bars label="دقائق العمل حسب اليوم" data={lastDays(today, 7).map((day) => ({ key: day, value: minutesOn(sessions, day), label: shortWeekday(weekdayOf(day)), highlight: day === today }))} /></div>
      </Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  if (data.phase === 'work') return <div className="home-line"><span>{data.topic.trim() || 'تعمل الآن'}</span><span className="chip is-accent">جارية</span></div>
  const minutes = minutesOn(data.sessions, today)
  return <p className="muted">{minutes ? `عملت اليوم ${countAfter(minutes, WORDS.minute)}` : 'ابدأ، وتوقف حين تتعب.'}</p>
}

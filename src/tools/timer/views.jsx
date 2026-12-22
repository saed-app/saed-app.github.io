import { useState } from 'react'
import { PauseIcon, PlayIcon } from '../../components/Icons.jsx'
import { TimerDial, useWakeLock } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Field, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { clock, lastDays, shortWeekday, toDay, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { toolStore, useInterval, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { elapsed, pause, play } from '../focus/logic.js'

// run: { startedAt, before, length } كما في التركيز. laps: وقت كل جولة منذ البداية. used: وقت كل مؤقت انتهى
export const DATA = { key: 'tool:timer', defaults: { mode: 'down', length: 10, run: null, laps: [], ended: null, used: [] } }

const MODES = [{ value: 'down', label: 'مؤقت' }, { value: 'up', label: 'ساعة إيقاف' }]
const LENGTHS = [1, 3, 5, 10, 15, 20, 30, 60]

function finish(data, now) {
  const { run, used } = data
  if (!run?.startedAt || !run.length || elapsed(run, now) < run.length) return null
  const at = run.startedAt + run.length - run.before
  return { run: null, ended: at, used: [...used, at].slice(-500) }
}

export const tick = (store, now) => {
  if (finish(store.value, now)) store.update((data) => finish(data, now))
}

export const alerts = ({ ended }) => (ended ? [{ id: `timer:${ended}`, at: ended, title: 'انتهى المؤقت', text: 'حان الوقت.' }] : [])

function useTimer() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const [now, setNow] = useState(() => Date.now())
  const running = Boolean(data.run?.startedAt)
  useInterval(() => {
    setNow(Date.now())
    tick(toolStore(DATA.key, DATA.defaults), Date.now())
  }, running ? 200 : null)
  return { data, update, ready, now, running }
}

export function Page() {
  const { data, update, ready, now, running } = useTimer()
  const start = () => update((state) => ({ ...play({ run: state.run, length: state.mode === 'down' ? state.length : null }, Date.now()), ...(state.run ? {} : { laps: [] }) }))
  useToolAdd(start)
  useWakeLock(running)
  if (!ready) return null
  const { run, mode, laps } = data
  const passed = elapsed(run, now)
  const total = mode === 'down' ? (run?.length ?? data.length * 60000) : 0

  return (
    <div className="tool-body stack">
      {!run && <ToolChoice label="النوع" options={MODES} value={mode} onChange={(value) => update({ mode: value, laps: [] })} />}
      <div className="center">
        <TimerDial ratio={total ? 1 - passed / total : 1} time={clock(total ? total - passed : Math.floor(passed / 1000) * 1000)} caption={!run ? 'جاهز؟' : running ? 'يعمل' : 'متوقف مؤقتاً'} />
        <div className="wrap">
          {running ? (
            <Button onClick={() => update((state) => pause(state, Date.now()))}><PauseIcon size={20} />إيقاف مؤقت</Button>
          ) : (
            <Button onClick={start}><PlayIcon size={20} />{run ? 'أكمل' : 'ابدأ'}</Button>
          )}
          {running && mode === 'up' && <Button kind="ghost" onClick={() => update((state) => ({ laps: [...state.laps, elapsed(state.run, Date.now())] }))}>جولة</Button>}
          {run && <Button kind="ghost" onClick={() => update({ run: null })}>إنهاء</Button>}
        </div>
      </div>
      {!run && mode === 'down' && (
        <Field label="المدة" group>
          <ToolChoice label="المدة" options={LENGTHS.map((value) => ({ value, label: value === 60 ? 'ساعة' : countOf(value, WORDS.minute) }))} value={data.length} onChange={(value) => update({ length: value })} />
        </Field>
      )}
      {mode === 'up' && laps.length > 0 && (
        <Section title="الجولات" count={laps.length}>
          <ol className="list">
            {laps.map((at, index) => <li className="item" key={at}><span className="grow">الجولة {index + 1}</span><span className="item-end ltr-num">{clock(at - (laps[index - 1] ?? 0))}</span></li>).reverse()}
          </ol>
        </Section>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="مدة خاصة" hint="بالدقائق"><Stepper label="مدة خاصة" min={1} max={240} value={data.length} onChange={(length) => update({ length })} /></ToolSetting>
}

export function Stats() {
  const [{ used }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const week = lastDays(today, 7).map((day) => ({ key: day, value: used.filter((at) => toDay(new Date(at)) === day).length, label: shortWeekday(weekdayOf(day)), highlight: day === today }))
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'مؤقتات اليوم', value: week.at(-1).value }, { label: 'آخر 7 أيام', value: week.reduce((sum, day) => sum + day.value, 0) }]} />
      <Section title="آخر 7 أيام"><div className="card"><Bars label="المؤقتات التي انتهت كل يوم" data={week} /></div></Section>
    </div>
  )
}

export function Home() {
  const { data, ready, now } = useTimer()
  if (!ready) return null
  if (!data.run) return <p className="muted">لا مؤقت يعمل الآن.</p>
  const passed = elapsed(data.run, now)
  return <div className="home-line"><span>{data.run.startedAt ? 'يعمل الآن' : 'متوقف مؤقتاً'}</span><strong className="ltr-num">{clock(data.run.length ? data.run.length - passed : Math.floor(passed / 1000) * 1000)}</strong></div>
}

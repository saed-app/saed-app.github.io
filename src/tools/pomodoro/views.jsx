import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { PauseIcon, PlayIcon } from '../../components/Icons.jsx'
import { ProjectField } from '../../components/ProjectField.jsx'
import { TimerDial, useWakeLock } from '../../components/TaskParts.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { clock, lastDays, minutesOn, shortWeekday, toDay, useDates, weekdayOf } from '../../core/dates.js'
import { useStopOthers } from '../../core/profiles.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useInterval, useToolData, useToolStore } from '../../core/toolData.js'
import { countOf, countAfter, WORDS } from '../../core/words.js'
import { DATA, lengthOf, MODES, pause, remaining, setMode, start, tick } from './logic.js'

function usePomodoro() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const store = useToolStore(DATA.key, DATA.defaults)
  const [now, setNow] = useState(() => Date.now())
  const running = Boolean(data.timer.endsAt)
  function refresh() {
    setNow(Date.now())
    tick(store, Date.now())
  }
  useInterval(refresh, running ? 250 : null)
  return { data, update, ready, now, running }
}

export function Page() {
  const { data, update, ready, now, running } = usePomodoro()
  const { today } = useDates()
  const { timer } = data
  const stopOthers = useStopOthers(DATA)
  const play = () => {
    stopOthers((state) => (state.timer.endsAt ? pause(state, Date.now()) : null))
    update((state) => (state.timer.endsAt ? null : start(state, Date.now())))
  }
  useToolAdd(play)

  useWakeLock(running)
  if (!ready) return null
  const left = remaining(data, now)
  const total = timer.length ?? lengthOf(data)
  const minutes = minutesOn(data.sessions, today)

  return (
    <div className="tool-body center">
      <ToolChoice label="نوع الجلسة" options={Object.entries(MODES).map(([value, label]) => ({ value, label }))} value={timer.mode} onChange={(mode) => update((state) => setMode(state, mode))} />
      <TimerDial ratio={left / total} time={clock(left)} caption={timer.mode === 'work' ? num(`الدورة ${timer.round} من ${data.rounds}`) : MODES[timer.mode]} />
      <div className="row">
        {running ? (
          <Button onClick={() => update((state) => pause(state, Date.now()))}><PauseIcon size={20} />إيقاف مؤقت</Button>
        ) : (
          <Button onClick={play}><PlayIcon size={20} />{timer.left === null ? 'ابدأ' : 'أكمل'}</Button>
        )}
        {(running || timer.left !== null) && <Button kind="ghost" onClick={() => update((state) => setMode(state, state.timer.mode))}>من البداية</Button>}
      </div>
      {!minutes && <p className="muted">لم تبدأ جلسة اليوم بعد.</p>}
      <ProjectField value={data.project} onChange={(project) => update({ project })} />
    </div>
  )
}

export function Settings() {
  const { data, update } = usePomodoro()
  const rows = [
    ['work', 'وقت العمل', 5, 180, 5],
    ['short', 'وقت الراحة', 1, 60, 1],
    ['long', 'الراحة الطويلة', 5, 60, 5],
  ]
  return (
    <>
      {rows.map(([key, label, min, max, step]) => (
        <ToolSetting key={key} label={label} hint="بالدقائق">
          <Stepper label={label} min={min} max={max} step={step} value={data[key]} onChange={(value) => update({ [key]: value })} />
        </ToolSetting>
      ))}
      <ToolSetting label="عدد الدورات" hint="بعدها تأتي الراحة الطويلة">
        <Stepper label="عدد الدورات" min={1} max={12} value={data.rounds} onChange={(rounds) => update({ rounds })} />
      </ToolSetting>
      <ToolSetting label="ابدأ الجلسة التالية تلقائياً" hint="ينتقل بين العمل والراحة دون أن تضغط">
        <Toggle label="ابدأ الجلسة التالية تلقائياً" checked={data.auto} onChange={(auto) => update({ auto })} />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const { data } = usePomodoro()
  const { today } = useDates()
  const week = lastDays(today, 7).map((day) => ({ day, value: minutesOn(data.sessions, day) }))
  const count = data.sessions.filter((session) => toDay(new Date(session.at)) >= week[0].day).length
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'دقائق اليوم', value: week.at(-1).value },
          { label: 'دقائق آخر 7 أيام', value: week.reduce((sum, item) => sum + item.value, 0) },
          { label: 'جلسات آخر 7 أيام', value: count },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card">
          <Bars label="دقائق العمل حسب اليوم" data={week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </div>
      </Section>
    </div>
  )
}

export function Home() {
  const { data, ready, now, running } = usePomodoro()
  const { today } = useDates()
  if (!ready) return null
  const minutes = minutesOn(data.sessions, today)
  if (running) return <div className="home-line"><span>{MODES[data.timer.mode]}</span><strong className="ltr-num">{clock(remaining(data, now))}</strong></div>
  return <p className="muted">{minutes ? `عملت اليوم ${countAfter(minutes, WORDS.minute)}` : 'لم تبدأ جلسة اليوم بعد.'}</p>
}

export function useHeadline() {
  const [{ sessions }] = useToolData(DATA.key, DATA.defaults)
  const minutes = minutesOn(sessions, useDates().today)
  return minutes ? { big: countOf(minutes, WORDS.minute), note: 'عملتها اليوم' } : null
}

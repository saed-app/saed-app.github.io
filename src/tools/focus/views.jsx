import { useEffect, useState } from 'react'
import { PauseIcon, PlayIcon } from '../../components/Icons.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { lastDays, shortWeekday, toDay, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { toolStore, useInterval, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { clock, DATA, lengthOf, minutesOn, MODES, pause, remaining, setMode, start, tick } from './logic.js'

const RING = 2 * Math.PI * 45

function useFocus() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const [now, setNow] = useState(() => Date.now())
  const running = Boolean(data.timer.endsAt)
  function refresh() {
    setNow(Date.now())
    tick(toolStore(DATA.key, DATA.defaults), Date.now())
  }
  useInterval(refresh, running ? 250 : null)
  return { data, update, ready, now, running }
}

export function Page() {
  const { data, update, ready, now, running } = useFocus()
  const { today } = useDates()
  const { timer } = data
  const play = () => update((state) => (state.timer.endsAt ? null : start(state, Date.now())))
  useToolAdd(play)

  // تبقى الشاشة مضاءة أثناء الجلسة إن سمح المتصفح
  useEffect(() => {
    if (!running) return undefined
    let lock
    let ended = false
    navigator.wakeLock?.request('screen').then((value) => {
      lock = value
      if (ended) lock.release()
    }).catch(() => {})
    return () => {
      ended = true
      lock?.release()
    }
  }, [running])

  if (!ready) return null
  const left = remaining(data, now)
  const total = timer.length ?? lengthOf(data)
  const minutes = minutesOn(data.sessions, today)

  return (
    <div className="tool-body center">
      <ToolChoice label="نوع الجلسة" options={Object.entries(MODES).map(([value, label]) => ({ value, label }))} value={timer.mode} onChange={(mode) => update((state) => setMode(state, mode))} />
      <div className="timer">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="45" fill="var(--surface)" stroke="var(--text)" strokeWidth="8" />
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--surface)" strokeWidth="6" />
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--accent)" strokeWidth="6" strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.min(1, left / total))} />
        </svg>
        <div className="timer-inner">
          <span className="timer-time" role="timer">{clock(left)}</span>
          <span className="muted">{timer.mode === 'work' ? `الجلسة ${timer.round} من ${data.rounds}` : MODES[timer.mode]}</span>
        </div>
      </div>
      <div className="row">
        {running ? (
          <Button onClick={() => update((state) => pause(state, Date.now()))}><PauseIcon size={20} />إيقاف مؤقت</Button>
        ) : (
          <Button onClick={play}><PlayIcon size={20} />{timer.left === null ? 'ابدأ' : 'أكمل'}</Button>
        )}
        {(running || timer.left !== null) && <Button kind="ghost" onClick={() => update((state) => setMode(state, state.timer.mode))}>من البداية</Button>}
      </div>
      <p className="muted">{minutes ? `ركزت اليوم ${countOf(minutes, WORDS.minute)}` : 'لم تبدأ جلسة اليوم بعد.'}</p>
    </div>
  )
}

export function Settings() {
  const { data, update } = useFocus()
  const rows = [
    ['work', 'مدة التركيز', 5, 120, 5],
    ['short', 'مدة الراحة', 1, 30, 1],
    ['long', 'مدة الراحة الطويلة', 5, 60, 5],
  ]
  return (
    <>
      {rows.map(([key, label, min, max, step]) => (
        <ToolSetting key={key} label={label} hint="بالدقائق">
          <Stepper label={label} min={min} max={max} step={step} value={data[key]} onChange={(value) => update({ [key]: value })} />
        </ToolSetting>
      ))}
      <ToolSetting label="جلسات قبل الراحة الطويلة">
        <Stepper label="جلسات قبل الراحة الطويلة" min={2} max={8} value={data.rounds} onChange={(rounds) => update({ rounds })} />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const { data } = useFocus()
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
          <Bars label="دقائق التركيز حسب اليوم" data={week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </div>
      </Section>
    </div>
  )
}

export function Home() {
  const { data, ready, now, running } = useFocus()
  const { today } = useDates()
  if (!ready) return null
  const minutes = minutesOn(data.sessions, today)
  if (running) return <div className="home-line"><span>{MODES[data.timer.mode]}</span><strong className="ltr-num">{clock(remaining(data, now))}</strong></div>
  return <p className="muted">{minutes ? `ركزت اليوم ${countOf(minutes, WORDS.minute)}` : 'لم تبدأ جلسة اليوم بعد.'}</p>
}

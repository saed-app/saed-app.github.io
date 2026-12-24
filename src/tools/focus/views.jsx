import { useEffect, useState } from 'react'
import { PauseIcon, PlayIcon } from '../../components/Icons.jsx'
import { ProjectField } from '../../components/ProjectField.jsx'
import { TimerDial, useWakeLock } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Field, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { ambient, AMBIENT_OPTIONS } from '../../core/ambient.js'
import { clock, lastDays, minutesOn, shortWeekday, toDay, useDates, weekdayOf } from '../../core/dates.js'
import { useStopOthers } from '../../core/profiles.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useInterval, useToolData, useToolStore } from '../../core/toolData.js'
import { countAfter, countOf, WORDS } from '../../core/words.js'
import { DATA, elapsed, pause, play, stop, tick } from './logic.js'

const LENGTHS = [null, 15, 30, 45, 60, 90, 120]

function useFocus() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const store = useToolStore(DATA.key, DATA.defaults)
  const [now, setNow] = useState(() => Date.now())
  const running = Boolean(data.run?.startedAt)
  useInterval(() => {
    setNow(Date.now())
    tick(store, Date.now())
  }, running ? 250 : null)
  return { data, update, ready, now, running }
}

// الصوت يستمر وأنت تتنقل بين الأدوات، ويتوقف مع توقف الجلسة
export function Background() {
  const [{ run, sound, volume }] = useToolData(DATA.key, DATA.defaults)
  const playing = Boolean(run?.startedAt && sound)
  useEffect(() => {
    if (playing) ambient.play(sound, volume)
  }, [playing, sound, volume])
  // يوقف صوته هو فقط، فقد يكون وضع آخر من الأداة هو الذي يعمل
  useEffect(() => (playing ? () => ambient.stop() : undefined), [playing])
  return null
}

function SoundChoice({ data, update }) {
  return (
    <>
      <ToolChoice label="صوت الخلفية" options={AMBIENT_OPTIONS} value={data.sound} onChange={(sound) => update({ sound })} />
      {data.sound && (
        <label className="volume">
          <span>مستوى الصوت</span>
          <input type="range" min="10" max="100" step="5" aria-label="مستوى الصوت" value={data.volume} onChange={(event) => update({ volume: Number(event.target.value) })} />
        </label>
      )}
    </>
  )
}

export function Page() {
  const { data, update, ready, now, running } = useFocus()
  const { today } = useDates()
  const stopOthers = useStopOthers(DATA)
  const start = () => {
    stopOthers((state) => (state.run?.startedAt ? pause(state, Date.now()) : null))
    update((state) => play(state, Date.now()))
  }
  useToolAdd(start)
  useWakeLock(running)
  if (!ready) return null

  const { run } = data
  const length = run ? run.length : data.length && data.length * 60000
  const passed = elapsed(run, now)
  const minutes = minutesOn(data.sessions, today)

  return (
    <div className="tool-body stack">
      <div className="center">
        <TimerDial
          ratio={length ? 1 - passed / length : 1}
          time={clock(length ? length - passed : Math.floor(passed / 1000) * 1000)}
          caption={!run ? (length ? 'جاهز؟' : 'وقت مفتوح') : running ? 'أنت تعمل الآن' : 'متوقف مؤقتاً'}
        />
        <div className="row">
          {running ? (
            <Button onClick={() => update((state) => pause(state, Date.now()))}><PauseIcon size={20} />إيقاف مؤقت</Button>
          ) : (
            <Button onClick={start}><PlayIcon size={20} />{run ? 'أكمل' : 'ابدأ'}</Button>
          )}
          {run && <Button kind="ghost" onClick={() => update((state) => stop(state, Date.now()))}>إنهاء</Button>}
        </div>
        {!minutes && <p className="muted">لم تبدأ جلسة اليوم بعد.</p>}
      </div>
      {!run && (
        <Field label="المدة" group>
          <ToolChoice label="المدة" options={LENGTHS.map((value) => ({ value, label: value ? countOf(value, WORDS.minute) : 'مفتوح' }))} value={data.length} onChange={(value) => update({ length: value })} />
        </Field>
      )}
      <ProjectField value={data.project} onChange={(project) => update({ project })} />
      <Field label="صوت الخلفية" group hint="يعمل مع المؤقت ويتوقف معه">
        <SoundChoice data={data} update={update} />
      </Field>
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <ToolSetting label="مدة خاصة" hint="بالدقائق">
      <Stepper label="مدة خاصة" min={5} max={240} step={5} value={data.length ?? 45} onChange={(length) => update({ length })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const week = lastDays(today, 7).map((day) => ({ day, value: minutesOn(data.sessions, day) }))
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'دقائق اليوم', value: week.at(-1).value },
          { label: 'دقائق آخر 7 أيام', value: week.reduce((sum, item) => sum + item.value, 0) },
          { label: 'جلسات آخر 7 أيام', value: data.sessions.filter((session) => toDay(new Date(session.at)) >= week[0].day).length },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card"><Bars label="دقائق التركيز حسب اليوم" data={week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} /></div>
      </Section>
    </div>
  )
}

export function Home() {
  const { data, ready, now, running } = useFocus()
  const { today } = useDates()
  if (!ready) return null
  const passed = elapsed(data.run, now)
  if (running) return <div className="home-line"><span>تعمل الآن</span><strong className="ltr-num">{clock(data.run.length ? data.run.length - passed : passed)}</strong></div>
  const minutes = minutesOn(data.sessions, today)
  return <p className="muted">{minutes ? `ركزت اليوم ${countAfter(minutes, WORDS.minute)}` : 'لم تبدأ جلسة اليوم بعد.'}</p>
}

export function useHeadline() {
  const [{ sessions }] = useToolData(DATA.key, DATA.defaults)
  const minutes = minutesOn(sessions, useDates().today)
  return minutes ? { big: countOf(minutes, WORDS.minute), note: 'ركزت فيها اليوم' } : null
}

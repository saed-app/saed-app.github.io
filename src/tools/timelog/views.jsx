import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { PlayIcon } from '../../components/Icons.jsx'
import { ProjectField, ProjectName } from '../../components/ProjectField.jsx'
import { focusQuickAdd, QuickAdd } from '../../components/TaskParts.jsx'
import { showToast } from '../../components/Toast.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, FormSheet, Ranks, Section, Stats as StatTiles, Stepper, TextInput } from '../../components/ui.jsx'
import { atTime, clock, lastDays, monthKey, toDay, useDates, weekOf } from '../../core/dates.js'
import { useStopOthers } from '../../core/profiles.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useInterval, useToolData } from '../../core/toolData.js'
import { formatNumber } from '../../core/words.js'

// run: { name, startedAt, project } ما يعمل الآن. items: { id, name, day, at, minutes, project }
export const DATA = { key: 'tool:timelog', defaults: { items: [], run: null, round: 1 } }

// التقريب إلى أعلى: 7 دقائق مع تقريب 15 تصبح 15، وأقل من نصف دقيقة لا يُسجل
export function stopRun({ run, items, round }, now) {
  if (!run) return null
  const passed = (now - run.startedAt) / 60000
  if (passed < 0.5) return { run: null }
  const minutes = Math.ceil(Math.round(passed) / round) * round
  return { run: null, items: [...items, { id: newId(), name: run.name, day: toDay(new Date(run.startedAt)), at: run.startedAt, minutes, ...(run.project ? { project: run.project } : {}) }] }
}

export const length = (minutes) => num(`${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`)
const sum = (items) => items.reduce((total, item) => total + item.minutes, 0)

export const forProject = ({ items }, id) => ({ minutes: sum(items.filter((item) => item.project === id)) })

export function byName(items) {
  const names = [...new Set(items.map((item) => item.name))]
  return names.map((name) => ({ key: name, label: name, value: sum(items.filter((item) => item.name === name)) })).sort((a, b) => b.value - a.value)
}

export const report = (rows) => rows.map((row) => `- ${row.label}: ${formatNumber(row.value / 60)} ساعة`).join('\n')

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('timelog')
  const { today, relativeDay } = useDates()
  const stopOthers = useStopOthers(DATA)
  const [now, setNow] = useState(() => Date.now())
  useInterval(() => setNow(Date.now()), data.run ? 1000 : null)
  useToolAdd(() => (data.run ? open({ id: null, name: '', day: today, minutes: 30, project: null }) : focusQuickAdd('timelog')))
  if (!ready) return null

  // العمل نفسه يبقى في مشروعه الذي اخترته له آخر مرة
  const projectFor = (items, name) => items.filter((item) => item.name === name).sort((a, b) => b.at - a.at)[0]?.project ?? null
  // بدء عمل جديد يوقف الذي قبله ويسجله
  const start = (name) => {
    setNow(Date.now())
    stopOthers((state) => stopRun(state, Date.now()))
    update((state) => ({ ...stopRun(state, Date.now()), run: { name, startedAt: Date.now(), project: projectFor(state.items, name) } }))
  }
  const recent = [...new Set([...data.items].sort((a, b) => b.at - a.at).map((item) => item.name))].filter((name) => name !== data.run?.name).slice(0, 6)
  const days = [...new Set(data.items.map((item) => item.day))].sort().reverse().slice(0, 14)

  return (
    <div className="tool-body stack">
      {data.run && (
        <div className="hero-card is-accent">
          <span className="chip">يعمل الآن</span>
          <h2 className="hero-title">{data.run.name}</h2>
          <p className="big-number"><span className="ltr-num">{clock(Math.max(0, now - data.run.startedAt))}</span></p>
          <ProjectField value={data.run.project} onChange={(project) => update((state) => ({ run: { ...state.run, project } }))} />
          <div className="wrap"><Button onClick={() => update((state) => stopRun(state, Date.now()))}>أوقفه وسجّله</Button></div>
        </div>
      )}
      <div className="stack-s">
        <QuickAdd docked id="timelog" label={data.run ? 'انتقل إلى عمل آخر' : 'على ماذا تعمل؟'} placeholder="اسم العميل أو العمل" button="ابدأ" onAdd={start} />
        {recent.length > 0 && <div className="tray">{recent.map((name) => <button type="button" key={name} className="tray-item pressable" onClick={() => start(name)}><PlayIcon size={16} />{name}</button>)}</div>}
        <button type="button" className="fold" onClick={() => open({ id: null, name: '', day: today, minutes: 30, project: null })}>نسيت تشغيله؟ أضف الوقت بنفسك</button>
      </div>
      {days.length === 0 && !data.run && <Empty title="أين تذهب ساعاتك؟" text="اكتب اسم العمل واضغط «ابدأ»، ثم أوقفه عندما تنتهي." />}
      {days.map((day) => {
        const list = data.items.filter((item) => item.day === day).sort((a, b) => b.at - a.at)
        return (
          <Section key={day} title={relativeDay(day)} action={<span className="chip"><span className="ltr-num">{length(sum(list))}</span></span>}>
            <ul className="list">
              {list.map((item) => (
                <li key={item.id}>
                  <button type="button" className="item" onClick={() => open({ id: item.id, name: item.name, day: item.day, minutes: item.minutes, project: item.project ?? null })}>
                    <span className="grow"><span className="item-title">{item.name}</span>{item.project && <span className="item-meta"><ProjectName id={item.project} /></span>}</span>
                    <span className="item-end ltr-num">{length(item.minutes)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )
      })}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الوقت' : 'وقت سابق'}
          draft={draft}
          canSave={Boolean(draft.name.trim())}
          onClose={close}
          onSave={() => {
            const item = { ...draft, name: draft.name.trim() }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId(), at: atTime(draft.day, '12:00') }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الوقت.'); close() } : undefined}
        >
          <Field label="العمل"><TextInput data-autofocus={draft.id ? undefined : true} placeholder="اسم العميل أو العمل" maxLength={80} value={draft.name} onChange={(event) => patch({ name: event.target.value })} /></Field>
          <ProjectField value={draft.project} onChange={(project) => patch({ project })} />
          <Field label="المدة" group hint="بالساعات والدقائق"><Stepper label="المدة" min={5} max={960} step={5} format={(value) => <span className="ltr-num">{length(value)}</span>} value={draft.minutes} onChange={(minutes) => patch({ minutes })} /></Field>
          <DayPicker past label="اليوم" value={draft.day} onChange={(day) => patch({ day })} />
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="التقريب إلى أعلى" hint="بالدقائق، ومفيد لمن يحاسب بالساعة"><Stepper label="التقريب إلى أعلى" min={1} max={30} value={data.round} step={data.round === 1 ? 4 : 5} onChange={(round) => update({ round })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today, weekStart } = useDates()
  const week = weekOf(today, weekStart)
  const month = byName(items.filter((item) => monthKey(item.day) === monthKey(today)))
  const hours = (value) => formatNumber(value / 60)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'ساعات اليوم', value: hours(sum(items.filter((item) => item.day === today))) }, { label: 'ساعات الأسبوع', value: hours(sum(items.filter((item) => week.includes(item.day)))) }, { label: 'ساعات آخر 30 يوماً', value: hours(sum(items.filter((item) => item.day >= lastDays(today, 30)[0] && item.day <= today))) }]} />
      <Section title="هذا الشهر بالساعات"><div className="card">{month.length ? <Ranks label="الساعات حسب العمل" format={hours} data={month} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
      {month.length > 0 && <Button kind="ghost" onClick={() => navigator.clipboard?.writeText(report(month)).then(() => showToast('تم نسخ التقرير.'), () => showToast('تعذر النسخ.'))}>انسخ تقرير الشهر</Button>}
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const [now, setNow] = useState(() => Date.now())
  useInterval(() => setNow(Date.now()), data.run ? 1000 : null)
  if (!ready) return null
  if (data.run) return <div className="home-line"><span>{data.run.name}</span><strong className="ltr-num">{clock(Math.max(0, now - data.run.startedAt))}</strong></div>
  const minutes = sum(data.items.filter((item) => item.day === today))
  return <p className="muted">{minutes ? <>سجلت اليوم <span className="ltr-num">{length(minutes)}</span></> : 'لم تسجل وقتاً اليوم.'}</p>
}

export function useHeadline() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const minutes = sum(items.filter((item) => item.day === today))
  return minutes ? { big: length(minutes), note: 'ساعات عملك اليوم' } : null
}

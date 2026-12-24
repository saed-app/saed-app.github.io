import { useState } from 'react'
import FillTemplate, { useTaskSheet } from '../../components/FillTemplate.jsx'
import { StarIcon } from '../../components/Icons.jsx'
import { useSendTask } from '../../components/SendTask.jsx'
import { DoneSection, focusQuickAdd, QuickAdd, TaskLine } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Field, IconAction, Section, Stats as StatTiles, Stepper, TextArea } from '../../components/ui.jsx'
import { addDays, atTime, lastDays, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useHomeOnce } from '../../core/homeOnce.jsx'
import { usePlacedTasks } from '../../core/placedTasks.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'
import { countOf, countAfter, WORDS } from '../../core/words.js'

// days: { [اليوم]: { startedAt, closedAt, note, mood } }، ومكان المهمة { spot: 'top' أو 'rest', day }
export const DATA = { key: 'tool:dayplan', defaults: { days: {}, top: 3, evening: 15 } }

const BLANK = { startedAt: null, closedAt: null, note: '', mood: null }
const MOODS = [{ value: 1, label: 'صعب' }, { value: 2, label: 'عادي' }, { value: 3, label: 'جيد' }, { value: 4, label: 'ممتاز' }]

export function closedStreak(days, today) {
  let day = days[today]?.closedAt ? today : addDays(today, -1)
  let count = 0
  while (days[day]?.closedAt) {
    count += 1
    day = addDays(day, -1)
  }
  return count
}

function useDayPlan() {
  const tasks = usePlacedTasks(DATA)
  const { today } = tasks.dates
  const plan = { ...BLANK, ...tasks.data.days[today] }
  const change = (patch) => tasks.update((state) => ({ days: { ...state.days, [today]: { ...BLANK, ...state.days[today], ...patch } } }))
  // المهمة التي وصلت من أداة أخرى دون يوم تُحسب لليوم
  const dayOf = (task) => (task.fixed && !task.doneAt ? today : tasks.data.place[task.id].day ?? today)
  const isTop = (task) => tasks.data.place[task.id].spot === 'top' && dayOf(task) === today
  const now = tasks.open.filter((task) => dayOf(task) === today).sort((a, b) => isTop(b) - isTop(a))
  return { ...tasks, today, plan, change, isTop, now, late: tasks.open.filter((task) => dayOf(task) < today) }
}

export function Page() {
  const state = useDayPlan()
  const { data, plan, change, today, late, now } = state
  const { openTask, sheet } = useTaskSheet(state)
  const { onSend, sendSheet } = useSendTask(state)
  const [part, setPart] = useState(null)
  const shown = part ?? (plan.startedAt && new Date().getHours() >= data.evening ? 'evening' : 'morning')
  useToolAdd(() => { setPart('morning'); setTimeout(() => focusQuickAdd('dayplan')) })
  if (!state.ready) return null

  const tomorrow = addDays(today, 1)
  const topCount = state.items.filter(state.isTop).length
  const setDay = (task, day) => state.setPlace(task.id, { day, spot: 'rest' })
  const star = (task) => {
    const isTop = state.isTop(task)
    return (
      <IconAction
        label={isTop ? `أزل ${task.text} من الأهم` : `اجعل ${task.text} من الأهم`}
        aria-pressed={isTop}
        disabled={!isTop && topCount >= data.top}
        onClick={() => state.setPlace(task.id, { spot: isTop ? 'rest' : 'top', day: today })}
      >
        <StarIcon size={22} active={isTop} />
      </IconAction>
    )
  }
  const doneToday = state.items.filter((item) => item.doneAt >= atTime(today)).sort((a, b) => a.doneAt - b.doneAt)
  const left = [...late, ...now]
  // الثابتة ترجع غداً وحدها
  const movable = left.filter((task) => !task.fixed)

  return (
    <div className="tool-body stack">
      <ToolChoice label="الوقت" options={[{ value: 'morning', label: 'بداية اليوم' }, { value: 'evening', label: 'نهاية اليوم' }]} value={shown} onChange={setPart} />

      {shown === 'morning' ? (
        <>
          {late.length > 0 && (
            <Section title="بقيت من قبل" count={late.length} className="is-late">
              <ul className="list">
                {late.map((task) => (
                  <li className="item is-stacked" key={task.id}>
                    <span className="item-title">{task.text}</span>
                    <span className="wrap">
                      <Button kind="ghost" onClick={() => setDay(task, today)}>اليوم</Button>
                      <Button kind="ghost" onClick={() => setDay(task, tomorrow)}>غداً</Button>
                      <Button kind="ghost" onClick={() => state.remove(task.id)}>احذفها</Button>
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="مهام اليوم" count={now.length}>
            <div className="stack-s">
              <p className="muted">ضع نجمة على أهم {countAfter(data.top, WORDS.task)}، وابدأ بها.</p>
              {now.length > 0 && (
                <ul className="list">
                  {now.map((task) => <TaskLine key={task.id} task={task} onToggle={state.toggle} onOpen={openTask} onSend={onSend} end={star(task)} />)}
                </ul>
              )}
              <QuickAdd docked id="dayplan" label="أضف إلى اليوم" onAdd={(text) => state.add(text, { day: today, spot: 'rest' })} />
              <FillTemplate
                toolId="dayplan"
                spots={[{ value: 'top', label: 'الأهم', rank: 0 }, { value: 'rest', label: 'بقية اليوم', rank: 0.4 }]}
                room={{ top: Math.max(0, data.top - topCount) }}
                until={today}
                max={8}
                onFill={(rows) => state.fill(rows.map(({ task, spot }) => [task.id, { spot, day: today }]))}
              />
            </div>
          </Section>
          {plan.startedAt ? <p className="muted">بدأت يومك. بالتوفيق.</p> : <Button onClick={() => change({ startedAt: Date.now() })}>ابدأ يومي</Button>}
        </>
      ) : (
        <>
          <Section title="أنجزت اليوم" count={doneToday.length}>
            {doneToday.length ? <ul className="list">{doneToday.map((task) => <TaskLine key={task.id} task={task} onToggle={state.toggle} />)}</ul> : <p className="muted">لم تسجل إنجازاً اليوم. غداً يوم جديد.</p>}
          </Section>
          {left.length > 0 && (
            <Section title="لم ينتهِ" count={left.length}>
              <div className="stack-s">
                <ul className="list">{left.map((task) => <TaskLine key={task.id} task={task} onToggle={state.toggle} end={!task.fixed && <Button kind="ghost" onClick={() => setDay(task, tomorrow)}>غداً</Button>} />)}</ul>
                {movable.length > 1 && <Button kind="ghost" onClick={() => movable.forEach((task) => setDay(task, tomorrow))}>انقلها كلها إلى الغد</Button>}
              </div>
            </Section>
          )}
          <Field label="كيف كان يومك؟" group><ToolChoice label="كيف كان يومك؟" options={MOODS} value={plan.mood} onChange={(mood) => change({ mood })} /></Field>
          <Field label="ماذا تتذكر للغد؟"><TextArea placeholder="من أين تكمل، أو من تتصل به" value={plan.note} onChange={(event) => change({ note: event.target.value })} /></Field>
          {plan.closedAt ? (
            <div className="hero-card is-accent"><h2 className="hero-title">انتهى يومك</h2><p>اترك الشغل هنا، وارتح.</p></div>
          ) : (
            <Button onClick={() => change({ closedAt: Date.now() })}>أنهِ يومي</Button>
          )}
        </>
      )}
      {shown === 'morning' && data.days[addDays(today, -1)]?.note && <div className="notice"><p className="grow"><strong>من أمس:</strong> {data.days[addDays(today, -1)].note}</p></div>}
      {sheet}
      {sendSheet}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <>
      <ToolSetting label="عدد أهم المهام"><Stepper label="عدد أهم المهام" min={1} max={5} value={data.top} onChange={(top) => update({ top })} /></ToolSetting>
      <ToolSetting label="متى يقترب آخر يومك؟" hint="بعدها تفتح الأداة على نهاية اليوم">
        <ToolChoice label="متى يقترب آخر يومك؟" options={[{ value: 14, label: '2 ظهراً' }, { value: 15, label: '3 عصراً' }, { value: 17, label: '5 عصراً' }, { value: 20, label: '8 مساءً' }]} value={data.evening} onChange={(evening) => update({ evening })} />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const tasks = usePlacedTasks(DATA)
  const { days } = tasks.data
  const { today } = useDates()
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'أيام متتالية أنهيتها', value: closedStreak(days, today) }, { label: 'أيام خططت لها', value: Object.values(days).filter((day) => day.startedAt).length }]} />
      <Section title="كيف كانت أيامك؟">
        <div className="card"><Bars label="تقييم آخر 7 أيام" format={(value) => MOODS[value - 1]?.label ?? ''} data={lastDays(today, 7).map((day) => ({ key: day, value: days[day]?.mood ?? 0, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} /></div>
      </Section>
      <DoneSection items={tasks.items} onToggle={tasks.toggle} />
    </div>
  )
}

export function Home() {
  const state = useDayPlan()
  const top = state.ready ? state.items.filter(state.isTop) : []
  const open = top.filter((task) => !task.doneAt)
  const { shown } = useHomeOnce(state.ready && !state.plan.closedAt ? open : [])
  if (!state.ready) return null
  if (state.plan.closedAt) return <p className="muted">أنهيت يومك.</p>
  if (!top.length) return <p className="muted">لم تختر أهم مهام اليوم بعد.</p>
  if (!open.length) return <p className="muted">أنجزت أهم مهام اليوم.</p>
  if (!shown.length) return <p className="muted">أهم مهام اليوم</p>
  return <ul>{shown.map((task) => <TaskLine key={task.id} task={task} onToggle={state.toggle} />)}</ul>
}

export function useHeadline() {
  const { ready, now, late } = useDayPlan()
  const count = ready ? now.length + late.length : 0
  return count ? { big: countOf(count, WORDS.task), note: 'في خطة اليوم' } : null
}

import FillTemplate, { useTaskSheet } from '../../components/FillTemplate.jsx'
import { CheckIcon } from '../../components/Icons.jsx'
import { useSendTask } from '../../components/SendTask.jsx'
import { DoneSection, QuickAdd, TaskLine, focusQuickAdd } from '../../components/TaskParts.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Section, Stats as StatTiles } from '../../components/ui.jsx'
import { addDays, atTime, lastDays, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useHomeOnce } from '../../core/homeOnce.jsx'
import { usePlacedTasks } from '../../core/placedTasks.js'
import { isResting } from '../../core/taskPlaces.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'
import { countAfter, WORDS } from '../../core/words.js'

// days: { [اليوم]: { id, text, doneAt } } أصعب مهمة في كل يوم
export const DATA = { key: 'tool:frog', defaults: { days: {}, showRest: true } }

export function frogStreak(days, today) {
  let day = days[today]?.doneAt ? today : addDays(today, -1)
  let count = 0
  while (days[day]?.doneAt) {
    count += 1
    day = addDays(day, -1)
  }
  return count
}

function useFrog() {
  const tasks = usePlacedTasks(DATA)
  const { today } = tasks.dates
  const saved = tasks.data.days[today]
  const task = saved && tasks.all.find((item) => item.id === saved.id)
  // قد تُنجز المهمة من أداة أخرى
  const frog = saved && { ...saved, text: task?.text ?? saved.text, doneAt: saved.doneAt ?? task?.doneAt ?? (task && isResting(task, today) ? atTime(today) : null) }
  const setDay = (value) => tasks.update((state) => ({ days: { ...state.days, [today]: value } }))
  return {
    ...tasks,
    frog,
    choose: (id, text) => setDay({ id, text, doneAt: null }),
    clear: () => tasks.update((state) => ({ days: Object.fromEntries(Object.entries(state.days).filter(([day]) => day !== today)) })),
    finish() {
      setDay({ ...saved, text: frog.text, doneAt: Date.now() })
      if (task && !task.doneAt) tasks.toggle(task, () => setDay({ ...saved, doneAt: null }))
    },
  }
}

export function Page() {
  const state = useFrog()
  const { frog, dates } = state
  const { openTask, sheet } = useTaskSheet(state)
  const { onSend, sendSheet } = useSendTask(state)
  useToolAdd(() => focusQuickAdd('frog'))
  if (!state.ready) return null

  const fill = (
    <FillTemplate
      toolId="frog"
      spots={[...(frog ? [] : [{ value: 'hard', label: 'الأصعب', rank: 0 }]), { value: 'rest', label: 'بعدها', rank: 0.4 }]}
      room={{ hard: 1 }}
      until={dates.today}
      onFill={(rows) => {
        const hard = rows.find((row) => row.spot === 'hard')
        state.fill(rows.map(({ task }) => [task.id, {}]), hard && state.clear)
        if (hard) state.choose(hard.task.id, hard.task.text)
      }}
    />
  )

  if (!frog) {
    return (
      <div className="tool-body stack">
        <div className="hero-card">
          <h2>ما المهمة التي تؤجلها؟</h2>
          <p>اختر أثقل مهمة عليك، وابدأ بها يومك قبل أي شيء آخر.</p>
          <QuickAdd docked id="frog" label="أصعب مهمة اليوم" button="اخترها" onAdd={(text) => state.choose(state.add(text), text)} />
        </div>
        {fill}
        {state.open.length > 0 && (
          <Section title="أو اختر من هذه" count={state.open.length}>
            <ul className="list">
              {state.open.map((task) => <TaskLine key={task.id} task={task} onToggle={state.toggle} onOpen={openTask} onSend={onSend} end={<Button kind="ghost" onClick={() => state.choose(task.id, task.text)}>اخترها</Button>} />)}
            </ul>
          </Section>
        )}
        {sheet}
        {sendSheet}
      </div>
    )
  }

  const rest = state.open.filter((task) => task.id !== frog.id)
  return (
    <div className="tool-body stack">
      <div className={`hero-card${frog.doneAt ? '' : ' is-accent'}`}>
        <span className="chip">{frog.doneAt ? 'أنجزتها' : 'ابدأ بها'}</span>
        <h2 className="hero-title">{frog.text}</h2>
        {frog.doneAt ? (
          <p>أصعب ما في يومك انتهى. الباقي أسهل.</p>
        ) : (
          <div className="wrap">
            <Button onClick={state.finish}><CheckIcon size={20} />أنجزتها</Button>
            <Button kind="ghost" onClick={state.clear}>اختر غيرها</Button>
          </div>
        )}
      </div>
      {state.data.showRest && rest.length > 0 && (
        <Section title={frog.doneAt ? 'بقية يومك' : 'بعدها'} count={rest.length}>
          <ul className="list">
            {rest.map((task) => <TaskLine key={task.id} task={task} onToggle={state.toggle} onOpen={openTask} onSend={onSend} />)}
          </ul>
        </Section>
      )}
      {fill}
      {sheet}
      {sendSheet}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <ToolSetting label="إظهار ما بعدها" hint="أخفها إن كانت تشغلك عن الأصعب">
      <Toggle label="إظهار ما بعدها" checked={data.showRest} onChange={(showRest) => update({ showRest })} />
    </ToolSetting>
  )
}

export function Stats() {
  const tasks = usePlacedTasks(DATA)
  const { days } = tasks.data
  const { today } = useDates()
  const chosen = Object.values(days)
  const week = lastDays(today, 7)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'أيام متتالية', value: frogStreak(days, today) },
          { label: 'أنجزت', value: chosen.filter((item) => item.doneAt).length, hint: `من ${countAfter(chosen.length, WORDS.day)}` },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card"><Bars label="الأيام التي أنجزت أصعبها" format={() => '✓'} data={week.map((day) => ({ key: day, value: days[day]?.doneAt ? 1 : 0, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} /></div>
      </Section>
      <DoneSection items={tasks.items} onToggle={tasks.toggle} />
    </div>
  )
}

export function Home() {
  const { frog, ready } = useFrog()
  const { shown } = useHomeOnce(ready && frog ? [frog] : [])
  if (!ready) return null
  if (!frog) return <p className="muted">لم تختر أصعب مهمة اليوم بعد.</p>
  if (!shown.length) return <p className="muted">أصعب مهمة اليوم</p>
  return <div className="home-line"><span>{frog.text}</span>{frog.doneAt && <span className="chip is-accent">أنجزتها</span>}</div>
}

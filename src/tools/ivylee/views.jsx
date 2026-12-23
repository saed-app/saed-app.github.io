import { useState } from 'react'
import FillTemplate, { useTaskSheet } from '../../components/FillTemplate.jsx'
import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from '../../components/Icons.jsx'
import { focusQuickAdd, QuickAdd, TaskLine, TaskTray } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Empty, IconAction, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { addDays, lastDays, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { usePlacedTasks } from '../../core/placedTasks.js'
import { putIn } from '../../core/taskPlaces.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'

// مكان المهمة { day, at }، والترتيب داخل اليوم حسب at
export const DATA = { key: 'tool:ivylee', defaults: { size: 6 } }

export const dayList = (items, place, day) =>
  items.filter((item) => place[item.id]?.day === day).sort((a, b) => place[a.id].at - place[b.id].at)

// تتبادل المهمتان وقتيهما، والترتيب حسب الوقت
export function swap(state, first, second) {
  const { place } = state.data
  state.setItems((items) => putIn(putIn(items, first, 'ivylee', { at: place[second].at }), second, 'ivylee', { at: place[first].at }))
}

export function Page() {
  const state = usePlacedTasks(DATA)
  const { data, dates } = state
  const { openTask, sheet } = useTaskSheet(state)
  const { today } = dates
  const tomorrow = addDays(today, 1)
  const [day, setDay] = useState(today)
  useToolAdd(() => focusQuickAdd('ivylee'))
  if (!state.ready) return null

  const shown = day === tomorrow ? tomorrow : today
  const list = dayList(state.items, data.place, shown)
  const active = list.find((task) => !task.doneAt)
  const full = list.length >= data.size
  const old = state.open.filter((task) => data.place[task.id].day < today)
  const put = (id, target) => state.setPlace(id, { day: target, at: Date.now() })

  return (
    <div className="tool-body stack">
      <ToolChoice label="اليوم" options={[{ value: today, label: 'اليوم' }, { value: tomorrow, label: 'غداً' }]} value={shown} onChange={setDay} />
      {shown === today && old.length > 0 && !full && (
        <div className="notice">
          <p className="grow">بقي من أيام سابقة {countOf(old.length, WORDS.task)}.</p>
          <Button kind="ghost" onClick={() => old.slice(0, data.size - list.length).forEach((task) => put(task.id, today))}>انقلها إلى اليوم</Button>
        </div>
      )}
      {list.length === 0 ? (
        <Empty title={shown === today ? 'رتّبها ثم ابدأ بالأولى' : 'جهّز غدك قبل أن تنام'} text={`اكتب أهم ${data.size} مهام بترتيب أهميتها، ولا تنتقل إلى الثانية قبل أن تنهي الأولى.`} />
      ) : (
        <ol className="list">
          {list.map((task, index) => (
            <TaskLine
              key={task.id}
              task={task}
              active={shown === today && task === active}
              start={<span className="rank-number">{index + 1}</span>}
              onToggle={state.toggle}
              onOpen={openTask}
              meta={shown === today && task === active ? 'ابدأ بها' : undefined}
              end={
                !task.doneAt && (
                  <span className="rank-tools">
                    <IconAction label={`ارفع ${task.text}`} disabled={index === 0} onClick={() => swap(state, task.id, list[index - 1].id)}><ChevronUpIcon size={18} /></IconAction>
                    <IconAction label={`أنزل ${task.text}`} disabled={index === list.length - 1} onClick={() => swap(state, task.id, list[index + 1].id)}><ChevronDownIcon size={18} /></IconAction>
                    <IconAction label={`أخرج ${task.text} من القائمة`} onClick={() => state.remove(task.id)}><CloseIcon size={18} /></IconAction>
                  </span>
                )
              }
            />
          ))}
        </ol>
      )}
      {full ? <p className="muted">اكتملت القائمة. أنجزها قبل أن تزيد عليها.</p> : <QuickAdd docked id="ivylee" label="أضف إلى القائمة" onAdd={(text) => state.add(text, { day: shown })} />}
      {!full && <TaskTray title="تنتظر دورها" tasks={state.open.filter((task) => ![today, tomorrow].includes(data.place[task.id].day))} startOpen onPick={(task) => put(task.id, shown)} />}
      {!full && (
        <FillTemplate
          toolId="ivylee"
          spots={[{ value: 'list', label: 'القائمة', rank: 0 }]}
          room={{ list: data.size - list.length }}
          until={shown}
          onFill={(rows) => state.fill(rows.map(({ task }) => [task.id, { day: shown }]))}
        />
      )}
      {sheet}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <ToolSetting label="عدد المهام" hint="الأصل ست مهام في اليوم">
      <Stepper label="عدد المهام" min={3} max={10} value={data.size} onChange={(size) => update({ size })} />
    </ToolSetting>
  )
}

export function Stats() {
  const state = usePlacedTasks(DATA)
  const { today } = useDates()
  const week = lastDays(today, 7).map((day) => {
    const list = dayList(state.items, state.data.place, day)
    return { day, total: list.length, value: list.filter((task) => task.doneAt).length }
  })
  const full = week.filter((item) => item.total > 0 && item.value === item.total).length
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'أنجزت في 7 أيام', value: week.reduce((sum, item) => sum + item.value, 0) }, { label: 'أيام أكملتها', value: full }]} />
      <Section title="آخر 7 أيام">
        <div className="card"><Bars label="المنجزة كل يوم" data={week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} /></div>
      </Section>
    </div>
  )
}

export function Home() {
  const state = usePlacedTasks(DATA)
  if (!state.ready) return null
  const list = dayList(state.items, state.data.place, state.dates.today)
  const active = list.find((task) => !task.doneAt)
  if (!list.length) return <p className="muted">لم ترتب قائمة اليوم بعد.</p>
  if (!active) return <p className="muted">أنهيت قائمة اليوم.</p>
  const rest = list.filter((task) => !task.doneAt).length - 1
  return <ul><TaskLine task={active} onToggle={state.toggle} meta={rest ? `الآن، وبعدها ${countOf(rest, WORDS.task)}` : 'آخر مهمة في القائمة'} /></ul>
}

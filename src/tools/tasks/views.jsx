import { useState } from 'react'
import { WhereField, whereOf } from '../../components/FillTemplate.jsx'
import { ChevronStartIcon, RepeatIcon, AlarmIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Check, DayPicker, Empty, Field, FormSheet, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { addDays, formatTime, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { setTools, takeOut, tasksIn } from '../../core/taskPlaces.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { completeTask, DATA, emptyTask, groupTasks, moveTask, REPEATS, saveTask, taskStats, undoComplete } from './logic.js'

function useTasks() {
  const [saved, update, ready] = useToolData(DATA.key, DATA.defaults)
  // ما كُتب في تقنية ولم يُشارك هنا يبقى فيها
  const data = { ...saved, items: tasksIn(saved.items, 'tasks') }
  const dates = useDates()
  const setItems = (change) => update((state) => ({ items: change(state.items) }))

  function toggle(task) {
    if (task.doneAt) {
      setItems((items) => items.map((item) => (item.id === task.id ? { ...item, doneAt: null } : item)))
      return
    }
    setItems((items) => completeTask(items, task.id, dates.today))
    showToast('أحسنت، تم الإنجاز.', () => setItems((items) => undoComplete(items, task.id)))
  }

  function remove(id) {
    const removed = data.items.find((item) => item.id === id)
    const stays = whereOf(removed).length > 1
    setItems((items) => takeOut(items, id, 'tasks'))
    showToast(stays ? 'خرجت من هنا، وبقيت في أداتها الأخرى.' : 'تم حذف المهمة.', () =>
      setItems((items) => (stays ? items.map((item) => (item.id === id ? removed : item)) : [...items, removed])),
    )
  }

  return { data, update, ready, dates, setItems, toggle, remove }
}

function TaskRow({ task, dates, onToggle, onOpen, showDay, drag }) {
  const late = !task.doneAt && task.day && task.day < dates.today
  const repeat = REPEATS.find((option) => option.value && option.value === task.repeat)
  return (
    <li
      className={`item${task.doneAt ? ' is-done' : ''}${late ? ' is-late' : ''}`}
      draggable={Boolean(drag)}
      onDragStart={drag && ((event) => { event.dataTransfer.setData('text/plain', task.id); event.dataTransfer.effectAllowed = 'move' })}
    >
      <Check checked={Boolean(task.doneAt)} label={`إنجاز ${task.text}`} onChange={() => onToggle(task)} />
      <button type="button" className="item-main" onClick={() => onOpen?.(task)}>
        <span className="item-title">{late ? <span className="marker">{task.text}</span> : task.text}</span>
        {(showDay || task.time || repeat || task.note) && (
          <span className="item-meta">
            {showDay && task.day && <span className="item-day">{late && 'كان موعدها '}{dates.relativeDay(task.day)}</span>}
            {task.time && <span><AlarmIcon size={15} /> {formatTime(task.time)}</span>}
            {repeat && <span><RepeatIcon size={15} /> {repeat.label}</span>}
            {task.note && <span>{task.note}</span>}
          </span>
        )}
      </button>
    </li>
  )
}

// كلمة تفتح قسمها، وتُسحب إليها المهمة لينتقل موعدها
function Tab({ label, count, selected, onSelect, onDropTask }) {
  const [over, setOver] = useState(false)
  return (
    <button
      type="button"
      className={`word-tab${over ? ' is-over' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
      onDragOver={(event) => { event.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        onDropTask(event.dataTransfer.getData('text/plain'))
      }}
    >
      {label} {count > 0 && <span className="word-count">{count}</span>}
    </button>
  )
}

// نافذة المهمة، من صفحتها ومن الرئيسية: سطر واحد ويومها، والبقية لمن يطلبها
function TaskSheet({ tasks, onSaved }) {
  const { draft, patch, close } = useDraft('tasks')
  return draft && tasks.ready ? <TaskForm draft={{ where: ['tasks'], ...draft }} patch={patch} close={close} tasks={tasks} onSaved={onSaved} /> : null
}

function TaskForm({ draft, patch, close, tasks: { data, dates, setItems, remove }, onSaved }) {
  const { today } = dates
  const days = [
    { value: today, label: 'اليوم' },
    { value: addDays(today, 1), label: 'غداً' },
    { value: null, label: 'بلا موعد' },
  ]
  const [more, setMore] = useState(() => Boolean(draft.id || draft.time || draft.repeat || draft.note || !days.some(({ value }) => value === draft.day)))
  const setDay = (day) => patch(day ? { day } : { day, time: null, repeat: null })

  return (
    <FormSheet
      title={draft.id ? 'تعديل المهمة' : 'مهمة جديدة'}
      draft={draft}
      canSave={Boolean(draft.text.trim()) && draft.where.length > 0}
      onClose={close}
      onDelete={draft.id ? () => { remove(draft.id); close() } : undefined}
      onSave={() => {
        const { where, ...task } = draft
        setItems((items) => {
          const next = saveTask(items, task, today)
          return setTools(next, task.id ?? next.at(-1).id, where)
        })
        close()
        onSaved?.(draft.day)
      }}
    >
      <TextInput className="title-field" data-autofocus aria-label="المهمة" placeholder="ماذا عليك؟" maxLength={200} value={draft.text} onChange={(event) => patch({ text: event.target.value })} />
      {more ? (
        <>
          <DayPicker allowNone value={draft.day} onChange={setDay} />
          <div className="form-field">
            <div className="form-inline">
              <span className="form-label">ذكّرني</span>
              {draft.time && <input type="time" className="field" aria-label="وقت التذكير" value={draft.time} onChange={(event) => event.target.value && patch({ time: event.target.value })} />}
              <Toggle label="ذكّرني" checked={Boolean(draft.time)} onChange={(on) => patch({ time: on ? data.remindTime : null, day: draft.day ?? today })} />
            </div>
          </div>
          <Field label="التكرار" group>
            <ToolChoice label="التكرار" options={REPEATS} value={draft.repeat} onChange={(repeat) => patch({ repeat, day: draft.day ?? (repeat ? today : null) })} />
          </Field>
          <Field label="تفاصيل">
            <TextArea placeholder="اختياري" value={draft.note} onChange={(event) => patch({ note: event.target.value })} />
          </Field>
          <WhereField value={draft.where} onChange={(where) => patch({ where })} />
        </>
      ) : (
        <div className="quick-day">
          <ToolChoice label="الموعد" options={days} value={draft.day} onChange={setDay} />
          <button type="button" className="word-link" onClick={() => setMore(true)}>موعد آخر أو تذكير أو تكرار</button>
        </div>
      )}
    </FormSheet>
  )
}

export function HomeAdd() {
  const tasks = useTasks()
  const { open } = useDraft('tasks')
  const { today } = tasks.dates
  useToolAdd(() => open({ ...emptyTask(), day: today, where: ['tasks'] }))
  // ما ليس لليوم لا يظهر في الرئيسية، فنخبره أين ذهب
  return <TaskSheet tasks={tasks} onSaved={(day) => day !== today && showToast('تم حفظها في «المهام».')} />
}

export function Page() {
  const tasks = useTasks()
  const { data, ready, dates, setItems, toggle } = tasks
  const { open } = useDraft('tasks')
  const [shown, setShown] = useState('today')
  const [doneOpen, setDoneOpen] = useState(false)
  const { today } = dates
  const groups = groupTasks(data.items, today)
  const tabs = {
    today: { label: 'اليوم', day: today, list: [...groups.late, ...groups.today], none: 'لا شيء لليوم.' },
    next: { label: 'القادمة', day: addDays(today, 1), list: groups.next, none: 'لا شيء قادم.' },
    someday: { label: 'بلا موعد', day: null, list: groups.someday, none: 'لا شيء هنا.' },
  }
  useToolAdd(() => open({ ...emptyTask(), day: tabs[shown].day, where: ['tasks'] }))
  if (!ready) return null

  const isEmpty = Object.values(tabs).every((tab) => tab.list.length === 0)
  const edit = (task) => open({ id: task.id, text: task.text, note: task.note, day: task.day, time: task.time, repeat: task.repeat, where: whereOf(task) })

  function drop(id, day) {
    const task = data.items.find((item) => item.id === id)
    if (!task || task.day === day) return
    // السحب إلى «القادمة» لا يغيّر مهمة موعدها قادم أصلاً
    if (day > today && task.day > today) return
    setItems((items) => moveTask(items, id, day))
  }

  return (
    <div className="tool-body stack">
      {isEmpty ? (
        <Empty title={groups.done.length ? 'أنجزت كل شيء' : 'ماذا عليك اليوم؟'} text="اكتب المهمة واحفظها، وكل ما عدا ذلك اختياري." />
      ) : (
        <div>
          <div className="word-tabs" role="group" aria-label="الموعد">
            {Object.entries(tabs).map(([key, tab]) => (
              <Tab key={key} label={tab.label} count={tab.list.length} selected={shown === key} onSelect={() => setShown(key)} onDropTask={(id) => drop(id, tab.day)} />
            ))}
          </div>
          {tabs[shown].list.length === 0 ? (
            <p className="task-none">{tabs[shown].none}</p>
          ) : (
            <ul className="list">
              {tabs[shown].list.map((task) => (
                <TaskRow key={task.id} task={task} dates={dates} onToggle={toggle} onOpen={edit} showDay={task.day !== today} drag />
              ))}
            </ul>
          )}
        </div>
      )}

      {data.showDone && groups.done.length > 0 && (
        <section>
          <button type="button" className="fold" aria-expanded={doneOpen} onClick={() => setDoneOpen(!doneOpen)}>
            المنجزة <span className="chip">{groups.done.length}</span>
            <ChevronStartIcon size={20} />
          </button>
          {doneOpen && <ul className="list">{groups.done.slice(0, 50).map((task) => <TaskRow key={task.id} task={task} dates={dates} onToggle={toggle} onOpen={edit} />)}</ul>}
        </section>
      )}

      {/* بعد الحفظ يُفتح القسم الذي ذهبت إليه المهمة */}
      <TaskSheet tasks={tasks} onSaved={(day) => setShown(!day ? 'someday' : day > today ? 'next' : 'today')} />
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <>
      <ToolSetting label="وقت التذكير المعتاد" hint="يظهر جاهزاً عند تشغيل «ذكّرني»">
        <input type="time" className="field" aria-label="وقت التذكير المعتاد" value={data.remindTime} onChange={(event) => event.target.value && update({ remindTime: event.target.value })} />
      </ToolSetting>
      <ToolSetting label="إظهار المنجزة">
        <Toggle label="إظهار المنجزة" checked={data.showDone} onChange={(showDone) => update({ showDone })} />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const { data, dates } = useTasks()
  const stats = taskStats(data.items, dates.today, dates.weekStart)
  const week = stats.week.reduce((sum, item) => sum + item.value, 0)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'أنجزت اليوم', value: stats.today },
          { label: 'أنجزت هذا الأسبوع', value: week },
          { label: 'المتأخرة', value: stats.late },
        ]}
      />
      <Section title="هذا الأسبوع">
        <div className="card">
          <Bars label="المهام المنجزة هذا الأسبوع" data={stats.week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === dates.today }))} />
        </div>
      </Section>
    </div>
  )
}

export function Home() {
  const { data, dates, toggle, ready } = useTasks()
  if (!ready) return null
  const groups = groupTasks(data.items, dates.today)
  const now = [...groups.late, ...groups.today]
  if (now.length === 0) return <p className="muted">لا شيء عليك اليوم.</p>
  return (
    <>
      <ul>
        {now.slice(0, 4).map((task) => (
          <TaskRow key={task.id} task={task} dates={dates} onToggle={toggle} showDay={task.day < dates.today} />
        ))}
      </ul>
      {now.length > 4 && <p className="muted">ومعها {countOf(now.length - 4, WORDS.task)}</p>}
    </>
  )
}

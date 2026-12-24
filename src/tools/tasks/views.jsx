import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { PlaceFields, whereOf } from '../../components/FillTemplate.jsx'
import { ChevronStartIcon, RepeatIcon, AlarmIcon } from '../../components/Icons.jsx'
import { useSendTask } from '../../components/SendTask.jsx'
import { DoneSection, FIXED_HINT, FIXED_LABEL, FixedMark, SendButton } from '../../components/TaskParts.jsx'
import { ProjectMark, ProjectName } from '../../components/ProjectField.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ByDay } from '../../components/Upcoming.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Check, DayPicker, Empty, Field, FormSheet, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { addDays, formatTime, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useHomeOnce } from '../../core/homeOnce.jsx'
import { usePlace } from '../../core/profileContext.js'
import { isResting, projectOf, setPlaces, takeOut, tasksIn } from '../../core/taskPlaces.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useDraft, useToolData } from '../../core/toolData.js'
import { useIsLaptop } from '../../core/viewport.js'
import { countOf, WORDS } from '../../core/words.js'
import { completeTask, DATA, emptyTask, FIXED, groupTasks, moveTask, REPEATS, reopenTask, saveTask, taskStats, undoComplete } from './logic.js'

// ضبط كل وضع وحده، والمهام نفسها في مخزن واحد
const usePrefs = (place) => useToolData(`tool:${place}`, DATA.defaults)

function useTasks() {
  const place = usePlace('tasks')
  const dates = useDates()
  const [{ remindTime, keepDone }] = usePrefs(place)
  const [saved, update, ready] = useToolData(DATA.key, DATA.defaults)
  // ما كُتب في تقنية ولم يُشارك هنا يبقى فيها
  const data = { remindTime, keepDone, items: tasksIn(saved.items, place).filter((item) => !isResting(item, dates.today)) }
  const setItems = (change) => update((state) => ({ items: change(state.items) }))

  function toggle(task) {
    if (task.doneAt) {
      setItems((items) => reopenTask(items, task.id))
      return
    }
    setItems((items) => completeTask(items, task.id, dates.today))
    showToast('أحسنت، تم الإنجاز.', () => setItems((items) => undoComplete(items, task.id)))
  }

  function remove(id) {
    const removed = data.items.find((item) => item.id === id)
    const stays = whereOf(removed).length > 1
    setItems((items) => takeOut(items, id, place))
    showToast(stays ? 'خرجت من هنا، وبقيت في أداتها الأخرى.' : 'تم حذف المهمة.', () =>
      setItems((items) => (stays ? items.map((item) => (item.id === id ? removed : item)) : [...items, removed])),
    )
  }

  return { place, tool: place, items: data.items, data, ready, dates, setItems, toggle, remove }
}

// الثابتة ترجع كل يوم دون موعد، والبقية ترجع في موعدها، فنفرّق بين اليوميتين بالاسم
const KINDS = [REPEATS[0], { value: 'fixed', label: FIXED_LABEL }, ...REPEATS.slice(1).map((option) => (option.value === 'daily' ? { ...option, label: 'كل يوم بموعد' } : option))]

function TaskRow({ task, dates, onToggle, onOpen, onSend, showDay, drag }) {
  const late = !task.doneAt && task.day && task.day < dates.today
  const repeat = KINDS.find((option) => option.value && option.value === task.repeat)
  return (
    <li
      className={`item${task.doneAt ? ' is-done' : ''}${late ? ' is-late' : ''}`}
      draggable={Boolean(drag && !task.fixed)}
      onDragStart={drag && !task.fixed && ((event) => { event.dataTransfer.setData('text/plain', task.id); event.dataTransfer.effectAllowed = 'move' })}
    >
      <Check checked={Boolean(task.doneAt)} label={`إنجاز ${task.text}`} onChange={() => onToggle(task)} />
      <button type="button" className="item-main" onClick={() => onOpen?.(task)}>
        <span className="item-title">{late ? <span className="marker">{task.text}</span> : task.text}</span>
        {((showDay && task.day) || task.time || repeat || task.fixed || task.note || projectOf(task)) && (
          <span className="item-meta">
            {showDay && task.day && <span className="item-day">{late && 'كان موعدها '}{dates.relativeDay(task.day)}</span>}
            {task.time && <span><AlarmIcon size={15} /> {formatTime(task.time)}</span>}
            {repeat && <span><RepeatIcon size={15} /> {repeat.label}</span>}
            {task.fixed && <FixedMark />}
            <ProjectMark task={task} />
            {task.note && <span>{task.note}</span>}
          </span>
        )}
      </button>
      <SendButton task={task} onSend={onSend} />
    </li>
  )
}

// مكان تُسحب إليه المهمة لينتقل موعدها
function useDrop(onDropTask) {
  const [over, setOver] = useState(false)
  return [over, {
    onDragOver: (event) => { event.preventDefault(); setOver(true) },
    onDragLeave: (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(false) },
    onDrop: (event) => {
      event.preventDefault()
      setOver(false)
      onDropTask(event.dataTransfer.getData('text/plain'))
    },
  }]
}

// على اللابتوب الأقسام الثلاثة ظاهرة معاً بدل الكلمات
function DropSection({ tab, side, onDropTask, children }) {
  const [over, drop] = useDrop(onDropTask)
  return (
    <section className={`section drop-section${side ? ' side-column' : ''}${over ? ' is-over' : ''}`} aria-label={tab.label} {...drop}>
      <header className="section-head">
        <h2>{tab.label}</h2>
        {tab.list.length > 0 && <span className="chip">{num(tab.list.length)}</span>}
      </header>
      {tab.list.length ? children : <p className="task-none">{tab.none}</p>}
    </section>
  )
}

// كلمة تفتح قسمها، وتُسحب إليها المهمة
function Tab({ label, count, selected, onSelect, onDropTask }) {
  const [over, drop] = useDrop(onDropTask)
  return (
    <button
      type="button"
      className={`word-tab${over ? ' is-over' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
      {...drop}
    >
      {label} {count > 0 && <span className="word-count">{num(count)}</span>}
    </button>
  )
}

// نافذة المهمة: سطر واحد ويومها وتذكيرها، والبقية تحت «خيارات أكثر»
function TaskSheet({ tasks, onSaved }) {
  const { draft, patch, close } = useDraft('tasks')
  return draft && tasks.ready ? <TaskForm draft={{ where: [tasks.place], ...draft }} patch={patch} close={close} tasks={tasks} onSaved={onSaved} /> : null
}

function TaskForm({ draft, patch, close, tasks: { data, dates, setItems, remove }, onSaved }) {
  const { today } = dates
  const days = [
    { value: today, label: 'اليوم' },
    { value: addDays(today, 1), label: 'غداً' },
    { value: null, label: 'بلا موعد' },
  ]
  const [more, setMore] = useState(() => Boolean(draft.id || draft.time || draft.repeat || draft.fixed || draft.note || !days.some(({ value }) => value === draft.day)))
  // الجديدة إذا بقي فيها شيء من «خيارات أكثر» بعد إعادة التحميل تُفتح عليه
  const [extraOpen, setExtraOpen] = useState(() => !draft.id && Boolean(draft.repeat || draft.fixed || draft.note))
  // لا حفظ دون أداة تظهر فيها المهمة، فلا نخفي السبب
  const extra = extraOpen || draft.where.length === 0
  const kind = KINDS.find(({ value }) => value && value === (draft.fixed ? 'fixed' : draft.repeat))
  const setDay = (day) => patch(day ? { day, fixed: false } : { day, time: null, repeat: null })

  return (
    <FormSheet
      title={draft.id ? 'تعديل المهمة' : 'مهمة جديدة'}
      draft={draft}
      canSave={Boolean(draft.text.trim()) && draft.where.length > 0}
      onClose={close}
      onDelete={draft.id ? () => { remove(draft.id); close() } : undefined}
      onSave={() => {
        const { where, project, ...task } = draft
        setItems((items) => {
          const next = saveTask(items, task, today)
          return setPlaces(next, task.id ?? next.at(-1).id, { where, project })
        })
        close()
        onSaved?.(draft.fixed ? today : draft.day)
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
              <Toggle label="ذكّرني" checked={Boolean(draft.time)} onChange={(on) => patch({ time: on ? data.remindTime : null, ...(on ? { day: draft.day ?? today, fixed: false } : {}) })} />
            </div>
          </div>
          <div className="form-field">
            <button type="button" className="fold" aria-expanded={extra} onClick={() => setExtraOpen(!extra)}>
              خيارات أكثر
              <ChevronStartIcon size={20} />
            </button>
            {!extra && (kind || draft.note.trim() || draft.project) && (
              <p className="item-meta">
                {kind && <span>{kind.label}</span>}
                <ProjectName id={draft.project} />
                {draft.note.trim() && <span>{draft.note}</span>}
              </p>
            )}
          </div>
          {extra && (
            <>
              <Field label="التكرار" group hint={draft.fixed ? FIXED_HINT : undefined}>
                <ToolChoice label="التكرار" options={KINDS} value={draft.fixed ? 'fixed' : draft.repeat} onChange={(repeat) => patch(repeat === 'fixed' ? FIXED : { fixed: false, repeat, day: draft.day ?? (repeat ? today : null) })} />
              </Field>
              <Field label="تفاصيل">
                <TextArea placeholder="اختياري" value={draft.note} onChange={(event) => patch({ note: event.target.value })} />
              </Field>
              <PlaceFields draft={draft} patch={patch} />
            </>
          )}
        </>
      ) : (
        <div className="quick-day">
          <ToolChoice label="الموعد" options={days} value={draft.day} onChange={setDay} />
          <button type="button" className="word-link" onClick={() => { setMore(true); setExtraOpen(true) }}>موعد آخر أو تذكير أو تكرار</button>
        </div>
      )}
    </FormSheet>
  )
}

export function Page() {
  const tasks = useTasks()
  const { place, data, ready, dates, setItems, toggle } = tasks
  const { open } = useDraft('tasks')
  const isLaptop = useIsLaptop()
  const { onSend, sendSheet } = useSendTask(tasks)
  const [shown, setShown] = useState('today')
  const [doneOpen, setDoneOpen] = useState(false)
  const { today } = dates
  const groups = groupTasks(data.items, today)
  const tabs = {
    today: { label: 'اليوم', day: today, list: [...groups.late, ...groups.today], none: 'لا شيء لليوم.' },
    next: { label: 'القادمة', day: addDays(today, 1), list: groups.next, none: 'لا شيء قادم.' },
    someday: { label: 'بلا موعد', day: null, list: groups.someday, none: 'لا شيء هنا.' },
  }
  useToolAdd(() => open({ ...emptyTask(), day: tabs[shown].day, where: [place] }))
  if (!ready) return null

  const isEmpty = Object.values(tabs).every((tab) => tab.list.length === 0)
  const edit = (task) => open({ id: task.id, text: task.text, note: task.note, day: task.day, time: task.time, repeat: task.repeat, fixed: Boolean(task.fixed), where: whereOf(task), project: projectOf(task) })

  function drop(id, day) {
    const task = data.items.find((item) => item.id === id)
    if (!task || task.day === day) return
    // السحب إلى «القادمة» لا يغيّر مهمة موعدها قادم أصلاً
    if (day > today && task.day > today) return
    setItems((items) => moveTask(items, id, day))
  }

  const rows = (list, showDay = true) => (
    <ul className="list">
      {list.map((task) => (
        <TaskRow key={task.id} task={task} dates={dates} onToggle={toggle} onOpen={edit} onSend={onSend} showDay={showDay && task.day !== today} drag />
      ))}
    </ul>
  )
  const section = (key, content, side) => <DropSection tab={tabs[key]} side={side} onDropTask={(id) => drop(id, tabs[key].day)}>{content}</DropSection>

  return (
    <div className="tool-body stack">
      {isEmpty ? (
        <Empty title={groups.done.length ? 'أنجزت كل شيء' : 'ماذا عليك اليوم؟'} text="اكتب المهمة واحفظها، وكل ما عدا ذلك اختياري." />
      ) : isLaptop ? (
        <div className="with-side">
          <div className="stack">
            {section('today', rows(tabs.today.list))}
            {section('someday', rows(tabs.someday.list))}
          </div>
          {section('next', <ByDay items={tabs.next.list}>{(list) => rows(list, false)}</ByDay>, true)}
        </div>
      ) : (
        <div>
          <div className="word-tabs" role="group" aria-label="الموعد">
            {Object.entries(tabs).map(([key, tab]) => (
              <Tab key={key} label={tab.label} count={tab.list.length} selected={shown === key} onSelect={() => setShown(key)} onDropTask={(id) => drop(id, tab.day)} />
            ))}
          </div>
          {tabs[shown].list.length === 0 ? (
            <p className="task-none">{tabs[shown].none}</p>
          ) : rows(tabs[shown].list)}
        </div>
      )}

      {data.keepDone && groups.done.length > 0 && (
        <section>
          <button type="button" className="fold" aria-expanded={doneOpen} onClick={() => setDoneOpen(!doneOpen)}>
            المنجزة <span className="chip">{num(groups.done.length)}</span>
            <ChevronStartIcon size={20} />
          </button>
          {doneOpen && <ul className="list">{groups.done.slice(0, 50).map((task) => <TaskRow key={task.id} task={task} dates={dates} onToggle={toggle} onOpen={edit} />)}</ul>}
        </section>
      )}

      {/* بعد الحفظ يُفتح القسم الذي ذهبت إليه المهمة */}
      <TaskSheet tasks={tasks} onSaved={(day) => setShown(!day ? 'someday' : day > today ? 'next' : 'today')} />
      {sendSheet}
    </div>
  )
}

export function Settings() {
  const [data, update] = usePrefs(usePlace('tasks'))
  return (
    <>
      <ToolSetting label="وقت التذكير المعتاد" hint="يظهر جاهزاً عند تشغيل «ذكّرني»">
        <input type="time" className="field" aria-label="وقت التذكير المعتاد" value={data.remindTime} onChange={(event) => event.target.value && update({ remindTime: event.target.value })} />
      </ToolSetting>
      <ToolSetting label="إظهار المنجزة" hint="تجدها دائماً في «تقرير»">
        <Toggle label="إظهار المنجزة" checked={data.keepDone} onChange={(keepDone) => update({ keepDone })} />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const { data, dates, toggle } = useTasks()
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
      <DoneSection items={data.items} onToggle={toggle} />
    </div>
  )
}

export function Home() {
  const { data, dates, toggle, ready } = useTasks()
  const groups = groupTasks(data.items, dates.today)
  const { shown, more } = useHomeOnce([...groups.late, ...groups.today], 4)
  if (!ready) return null
  if (shown.length === 0) return <p className="muted">لا شيء عليك اليوم.</p>
  return (
    <>
      <ul>
        {shown.map((task) => (
          <TaskRow key={task.id} task={task} dates={dates} onToggle={toggle} showDay={task.day < dates.today} />
        ))}
      </ul>
      {more > 0 && <p className="muted">ومعها {countOf(more, WORDS.task)}</p>}
    </>
  )
}

export function useHeadline() {
  const { data, dates } = useTasks()
  const { late, today } = groupTasks(data.items, dates.today)
  const count = late.length + today.length
  return count ? { big: countOf(count, WORDS.task), note: late.length ? `عليك اليوم، والمتأخر منها ${num(late.length)}` : 'عليك اليوم' } : null
}

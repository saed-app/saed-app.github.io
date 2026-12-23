import { useState } from 'react'
import FillTemplate, { useTaskSheet } from '../../components/FillTemplate.jsx'
import { CloseIcon, PlayIcon } from '../../components/Icons.jsx'
import { focusQuickAdd, QuickAdd, TaskLine } from '../../components/TaskParts.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Empty, IconAction, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { clock } from '../../core/dates.js'
import { placedIn, usePlacedTasks } from '../../core/placedTasks.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useInterval, useToolData } from '../../core/toolData.js'
import { countAfter, countOf, WORDS } from '../../core/words.js'

// run: دفعة تعمل الآن { startedAt, skipped, done }، و runs ما انتهى منها
export const DATA = { key: 'tool:batch', defaults: { minutes: 5, run: null, runs: [], showDone: true } }

export function Page() {
  const state = usePlacedTasks(DATA)
  const { data, update } = state
  const { openTask, sheet } = useTaskSheet(state)
  const [now, setNow] = useState(() => Date.now())
  useInterval(() => setNow(Date.now()), data.run ? 500 : null)
  useToolAdd(() => focusQuickAdd('batch'))
  if (!state.ready) return null

  const list = placedIn(state)
  const waiting = list.filter((task) => !task.doneAt)

  function finish() {
    const { startedAt, done } = data.run
    update((value) => ({ run: null, runs: done ? [...value.runs, { at: Date.now(), done, minutes: Math.max(1, Math.round((Date.now() - startedAt) / 60000)) }] : value.runs }))
  }

  if (data.run) {
    const left = waiting.filter((task) => !data.run.skipped.includes(task.id))
    const task = left[0]
    return (
      <div className="tool-body stack">
        <div className="hero-card is-accent">
          <span className="chip"><span className="ltr-num">{clock(Math.max(0, now - data.run.startedAt))}</span></span>
          <h2 className="hero-title">{task ? task.text : 'انتهت الدفعة'}</h2>
          <p>{task ? (left.length > 1 ? `وبعدها ${countOf(left.length - 1, WORDS.task)}` : 'هذه آخر واحدة') : `أنجزت ${countAfter(data.run.done, WORDS.task)}.`}</p>
          <div className="wrap">
            {task ? (
              <>
                <Button onClick={() => { state.toggle(task, () => update((value) => (value.run ? { run: { ...value.run, done: value.run.done - 1 } } : null))); update((value) => ({ run: { ...value.run, done: value.run.done + 1 } })) }}>تمت</Button>
                <Button kind="ghost" onClick={() => update((value) => ({ run: { ...value.run, skipped: [...value.run.skipped, task.id] } }))}>تخطَّها</Button>
                <Button kind="ghost" onClick={finish}>أوقف الدفعة</Button>
              </>
            ) : <Button onClick={finish}>تم</Button>}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="tool-body stack">
      {list.length === 0 && <Empty title="صغيرة لكنها تتراكم" text={`اجمع هنا كل ما لا يأخذ أكثر من ${countAfter(data.minutes, WORDS.minute)}، ثم أنجزه دفعة واحدة.`} />}
      <QuickAdd docked id="batch" label="مهمة سريعة" placeholder="رد على رسالة، أو اتصال قصير" onAdd={(text) => state.add(text)} />
      {list.length > 0 && (
        <ul className="list">
          {list.map((task) => (
            <TaskLine key={task.id} task={task} onToggle={state.toggle} onOpen={openTask} end={!task.doneAt && <IconAction label={`أخرج ${task.text}`} onClick={() => state.remove(task.id)}><CloseIcon size={18} /></IconAction>} />
          ))}
        </ul>
      )}
      {waiting.length > 0 && (
        <div className="row">
          <Button onClick={() => { setNow(Date.now()); update({ run: { startedAt: Date.now(), skipped: [], done: 0 } }) }}><PlayIcon size={20} />ابدأ الدفعة</Button>
          <span className="muted">نحو {countAfter(waiting.length * data.minutes, WORDS.minute)}</span>
        </div>
      )}
      <FillTemplate toolId="batch" auto={false} spots={[{ value: 'quick', label: 'سريعة' }]} onFill={(rows) => state.fill(rows.map(({ task }) => [task.id, {}]))} />
      {sheet}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <ToolSetting label="أطول مدة للمهمة السريعة" hint="بالدقائق">
      <Stepper label="أطول مدة للمهمة السريعة" min={2} max={15} value={data.minutes} onChange={(minutes) => update({ minutes })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [{ runs }] = useToolData(DATA.key, DATA.defaults)
  const done = runs.reduce((sum, run) => sum + run.done, 0)
  const minutes = runs.reduce((sum, run) => sum + run.minutes, 0)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'الدفعات', value: runs.length }, { label: 'المهام المنجزة فيها', value: done }]} />
      <Section title="معدلك"><p className="muted">{done ? `كل مهمة أخذت نحو ${countAfter(Math.max(1, Math.round(minutes / done)), WORDS.minute)}.` : 'لا شيء هنا بعد.'}</p></Section>
    </div>
  )
}

export function Home() {
  const state = usePlacedTasks(DATA)
  if (!state.ready) return null
  const count = placedIn(state).filter((task) => !task.doneAt).length
  return count ? <p>تنتظرك {countOf(count, WORDS.task)}.</p> : <p className="muted">لا مهام سريعة الآن.</p>
}

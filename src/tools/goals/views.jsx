import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { ChevronStartIcon, CloseIcon, EditIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Check, DayPicker, Empty, Field, FormSheet, IconAction, Progress, Ranks, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { daysBetween, shortWeekday, useDates, weekdayOf, weekOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { addStep, DATA, emptyGoal, openGoals, progress, removeStep, saveGoal, setGoalDone, toggleStep } from './logic.js'

const useGoals = () => useToolData(DATA.key, DATA.defaults)

function deadlineText(goal, today) {
  if (!goal.deadline) return null
  const left = daysBetween(today, goal.deadline)
  if (left === 0) return 'آخر يوم اليوم'
  return left > 0 ? `بقي ${countOf(left, WORDS.day)}` : `تأخر ${countOf(-left, WORDS.day)}`
}

function GoalCard({ goal, update, today, onEdit }) {
  const [text, setText] = useState('')
  const state = progress(goal)
  const setItems = (change) => update(({ items }) => ({ items: change(items) }))

  function finish() {
    setItems((items) => setGoalDone(items, goal.id, today))
    showToast('مبارك، حققت هدفك.', () => setItems((items) => setGoalDone(items, goal.id, null)))
  }

  return (
    <article className="card stack-s">
      <header className="row">
        <div className="grow">
          <h2>{goal.title}</h2>
          {goal.deadline && <span className="muted">{deadlineText(goal, today)}</span>}
        </div>
        <IconAction label={`تعديل ${goal.title}`} onClick={() => onEdit(goal)}><EditIcon size={20} /></IconAction>
      </header>
      {state.total > 0 && (
        <>
          <Progress label={`التقدم في ${goal.title}`} value={state.done} max={state.total} />
          <ul>
            {goal.steps.map((step) => (
              <li className={`item goal-step${step.doneDay ? ' is-done' : ''}`} key={step.id}>
                <Check checked={Boolean(step.doneDay)} label={`إنجاز ${step.text}`} onChange={() => setItems((items) => toggleStep(items, goal.id, step.id, today))} />
                <span className="item-title grow">{step.text}</span>
                <IconAction label={`حذف ${step.text}`} onClick={() => setItems((items) => removeStep(items, goal.id, step.id))}><CloseIcon size={18} /></IconAction>
              </li>
            ))}
          </ul>
        </>
      )}
      <form
        className="add-line"
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) setItems((items) => addStep(items, goal.id, text))
          setText('')
        }}
      >
        <TextInput aria-label={`خطوة جديدة في ${goal.title}`} placeholder={state.total ? 'خطوة أخرى' : 'ما أول خطوة؟'} maxLength={120} value={text} onChange={(event) => setText(event.target.value)} />
        <Button kind="ghost" type="submit" disabled={!text.trim()}>أضف</Button>
      </form>
      <Button kind={state.total > 0 && state.done === state.total ? 'primary' : 'ghost'} onClick={finish}>حققت الهدف</Button>
    </article>
  )
}

export function Page() {
  const [data, update, ready] = useGoals()
  const { today, relativeDay } = useDates()
  const { draft, open, patch, close } = useDraft('goals')
  const [doneOpen, setDoneOpen] = useState(false)
  useToolAdd(() => open(emptyGoal()))
  if (!ready) return null
  const goals = openGoals(data.items)
  const done = data.items.filter((goal) => goal.doneDay)

  return (
    <div className="tool-body stack">
      {goals.length === 0 ? (
        <Empty title={done.length ? 'ما هدفك التالي؟' : 'ما الذي تريد الوصول إليه؟'} text="اكتب الهدف، ثم قسّمه إلى خطوات صغيرة." />
      ) : (
        <div className="split">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} update={update} today={today} onEdit={(item) => open({ id: item.id, title: item.title, deadline: item.deadline })} />
          ))}
        </div>
      )}
      {data.showDone && done.length > 0 && (
        <section>
          <button type="button" className="fold" aria-expanded={doneOpen} onClick={() => setDoneOpen(!doneOpen)}>
            أهداف حققتها <span className="chip">{num(done.length)}</span>
            <ChevronStartIcon size={20} />
          </button>
          {doneOpen && (
            <ul className="list">
              {done.map((goal) => (
                <li className="item" key={goal.id}>
                  <Check checked label={`إعادة فتح ${goal.title}`} onChange={() => update(({ items }) => ({ items: setGoalDone(items, goal.id, null) }))} />
                  <span className="item-title grow">{goal.title}</span>
                  <span className="muted">{relativeDay(goal.doneDay)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الهدف' : 'هدف جديد'}
          draft={draft}
          canSave={Boolean(draft.title.trim())}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الهدف.'); close() } : undefined}
          onSave={() => { update((state) => ({ items: saveGoal(state.items, draft, today) })); close() }}
        >
          <Field label="الهدف">
            <TextInput data-autofocus placeholder="مثل: حفظ جزء عمّ" maxLength={120} value={draft.title} onChange={(event) => patch({ title: event.target.value })} />
          </Field>
          <DayPicker allowNone label="تريد تحقيقه قبل" value={draft.deadline} onChange={(deadline) => patch({ deadline })} />
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useGoals()
  return (
    <ToolSetting label="إظهار ما حققته">
      <Toggle label="إظهار ما حققته" checked={data.showDone} onChange={(showDone) => update({ showDone })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useGoals()
  const { today, weekStart } = useDates()
  const steps = data.items.flatMap((goal) => goal.steps)
  const goals = openGoals(data.items)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'أهداف حققتها', value: data.items.length - goals.length },
          { label: 'أهداف تعمل عليها', value: goals.length },
          { label: 'خطوات أنجزتها', value: steps.filter((step) => step.doneDay).length },
        ]}
      />
      <Section title="خطوات هذا الأسبوع">
        <div className="card">
          <Bars label="الخطوات المنجزة هذا الأسبوع" data={weekOf(today, weekStart).map((day) => ({ key: day, value: steps.filter((step) => step.doneDay === day).length, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </div>
      </Section>
      {goals.length > 0 && (
        <Section title="التقدم">
          <div className="card"><Ranks label="التقدم في كل هدف" max={100} format={(value) => `${value}%`} data={goals.map((goal) => ({ key: goal.id, label: goal.title, value: progress(goal).percent }))} /></div>
        </Section>
      )}
    </div>
  )
}

export function Home() {
  const [data, , ready] = useGoals()
  if (!ready) return null
  const goals = openGoals(data.items).slice(0, 3)
  if (goals.length === 0) return <p className="muted">لم تضف هدفاً بعد.</p>
  return <Ranks label="أهدافك" max={100} format={(value) => `${value}%`} data={goals.map((goal) => ({ key: goal.id, label: goal.title, value: progress(goal).percent }))} />
}

export function useHeadline() {
  const [data] = useGoals()
  const count = openGoals(data.items).length
  return count ? { big: countOf(count, WORDS.goal), note: 'قيد العمل' } : null
}

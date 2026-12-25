import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { AlarmIcon, BackIcon, CheckIcon, ChevronStartIcon, PlayIcon } from '../../components/Icons.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Check, Empty, Field, FormSheet, IconAction, MonthNav, Progress, Ranks, Section, Stats as StatTiles, TextInput, WeekdayPicker } from '../../components/ui.jsx'
import { addDays, firstOfMonth, formatTime, formatWeekday, monthDays, startOfWeek, useDates, weekdayLetter, weekdayOf, weekOf } from '../../core/dates.js'
import { notifier, SOUND_OPTIONS } from '../../core/notifier.js'
import { isPhoneApp } from '../../core/phone.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { useIsLaptop } from '../../core/viewport.js'
import { countOf, WORDS } from '../../core/words.js'
import { DATA, emptyHabit, EVERY_DAY, isDone, isDue, rate, saveHabit, SCENES, setDone, streak, totalRate } from './logic.js'

const useHabits = () => useToolData(DATA.key, DATA.defaults)

function TodayList({ data, update, today, onOpen, limit }) {
  const habits = data.habits.filter((habit) => isDue(habit, today)).slice(0, limit)
  if (habits.length === 0) return <p className="muted">لا عادات لليوم.</p>
  return (
    <ul className={onOpen ? 'list' : ''}>
      {habits.map((habit) => {
        const done = isDone(data.log, habit, today)
        const days = streak(data.log, habit, today)
        return (
          <li className={`item${done ? ' is-done' : ''}`} key={habit.id}>
            <Check checked={done} label={`إنجاز ${habit.name}`} onChange={(on) => update((state) => ({ log: setDone(state.log, habit.id, today, on) }))} />
            <button type="button" className="item-main" onClick={() => onOpen?.(habit)}>
              <span className="item-title">{habit.name}</span>
              {habit.time && <span className="item-meta"><span><AlarmIcon size={15} /> {formatTime(habit.time)}</span></span>}
            </button>
            {days > 1 && <span className="chip is-accent">{countOf(days, WORDS.day)}</span>}
          </li>
        )
      })}
    </ul>
  )
}

function HabitTable({ data, update, days, today, onOpen, isWeek }) {
  return (
    <div className="habit-scroll">
      <table className={`habit-table${isWeek ? ' is-week' : ''}`}>
        <thead>
          <tr>
            <th scope="col">العادة</th>
            {days.map((day) => (
              <th scope="col" key={day} abbr={formatWeekday(day)}>{isWeek ? weekdayLetter(weekdayOf(day)) : num(Number(day.slice(8)))}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.habits.map((habit) => (
            <tr key={habit.id}>
              <th scope="row">
                <button type="button" className="item-main" onClick={() => onOpen(habit)}>{habit.name}</button>
              </th>
              {days.map((day) => {
                const done = isDone(data.log, habit, day)
                const locked = day > today || (!done && !isDue(habit, day))
                return (
                  <td key={day}>
                    <button
                      type="button"
                      className={`habit-cell${done ? ' is-on' : ''}${day === today ? ' is-today' : ''}`}
                      aria-pressed={done}
                      aria-label={`${habit.name}، ${formatWeekday(day)} ${Number(day.slice(8))}`}
                      disabled={locked}
                      onClick={() => update((state) => ({ log: setDone(state.log, habit.id, day, !done) }))}
                    >
                      {done && <CheckIcon size={isWeek ? 18 : 14} />}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Page() {
  const [data, update, ready] = useHabits()
  const { today, weekStart, formatDay } = useDates()
  const isLaptop = useIsLaptop()
  const { draft, open, patch, close } = useDraft('habits')
  const [shown, setShown] = useState(today)
  useToolAdd(() => open(emptyHabit()))
  if (!ready) return null

  const edit = (habit) => open({ id: habit.id, name: habit.name, days: habit.days, time: habit.time })
  const week = weekOf(shown, weekStart)

  return (
    <div className="tool-body stack">
      {data.habits.length === 0 ? (
        <Empty title="ابدأ بعادة صغيرة" text="اسم وأيام ووقت، ثم علّمها كل يوم." />
      ) : (
        <>
          <Section title="اليوم"><TodayList data={data} update={update} today={today} onOpen={edit} /></Section>
          <section className="stack-s">
            {isLaptop ? (
              <MonthNav month={firstOfMonth(shown)} max={today} onChange={setShown} />
            ) : (
              <div className="month-nav">
                <IconAction label="الأسبوع السابق" onClick={() => setShown(addDays(shown, -7))}><BackIcon size={22} /></IconAction>
                <h2>{startOfWeek(today, weekStart) === week[0] ? 'هذا الأسبوع' : `من ${formatDay(week[0])}`}</h2>
                <IconAction label="الأسبوع التالي" disabled={week[6] >= today} onClick={() => setShown(addDays(shown, 7))}><ChevronStartIcon size={22} /></IconAction>
              </div>
            )}
            <HabitTable data={data} update={update} today={today} onOpen={edit} isWeek={!isLaptop} days={isLaptop ? monthDays(shown) : week} />
          </section>
        </>
      )}

      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل العادة' : 'عادة جديدة'}
          draft={draft}
          canSave={Boolean(draft.name.trim()) && draft.days.length > 0}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'habits', draft.id, 'تم حذف العادة.'); close() } : undefined}
          onSave={() => { update((state) => ({ habits: saveHabit(state.habits, draft, today) })); close() }}
        >
          <Field label="العادة">
            <TextInput data-autofocus placeholder="مثل: المشي" maxLength={60} value={draft.name} onChange={(event) => patch({ name: event.target.value })} />
          </Field>
          <Field label="أيامها" group hint={draft.days.length === 7 ? 'كل يوم' : draft.days.length === 0 ? 'اختر يوماً على الأقل' : undefined}>
            <WeekdayPicker value={draft.days} onChange={(days) => patch({ days })} />
            {draft.days.length < 7 && <button type="button" className="text-button pressable" onClick={() => patch({ days: EVERY_DAY })}>كل يوم</button>}
          </Field>
          <div className="form-field">
            <div className="form-inline">
              <span className="form-label">منبه</span>
              {draft.time && <input type="time" className="field" aria-label="وقت المنبه" value={draft.time} onChange={(event) => event.target.value && patch({ time: event.target.value })} />}
              <Toggle label="منبه" checked={Boolean(draft.time)} onChange={(on) => patch({ time: on ? '07:00' : null })} />
            </div>
            {draft.time && <span className="form-hint">{isPhoneApp() ? 'يرن وساعد مفتوح، ويصلك إشعار وهو مغلق.' : 'يرن وساعد مفتوح.'}</span>}
          </div>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useHabits()
  return (
    <>
      <ToolSetting label="صوت المنبه" wide>
        <ToolChoice label="صوت المنبه" options={SOUND_OPTIONS} value={data.sound} onChange={(sound) => { update({ sound }); notifier.playSound(sound) }} />
        <Button kind="ghost" onClick={() => notifier.playSound(data.sound)}><PlayIcon size={18} />اسمعه</Button>
      </ToolSetting>
      <ToolSetting label="خلفية شاشة المنبه" wide>
        <ToolChoice label="خلفية شاشة المنبه" options={SCENES} value={data.scene} onChange={(scene) => update({ scene })} />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const [data] = useHabits()
  const { today, weekStart } = useDates()
  const [month, setMonth] = useState(firstOfMonth(today))
  const [chosen, setChosen] = useState(null)
  if (data.habits.length === 0) return <Empty title="لا تقارير بعد" text="أضف عادة وعلّمها، ثم تابع تقدمك هنا." />

  const week = weekOf(today, weekStart)
  const days = monthDays(month)
  const habit = data.habits.find((item) => item.id === chosen) ?? data.habits[0]
  const weekRate = rate(data.log, habit, week, today)
  const monthRate = rate(data.log, habit, days, today)
  const all = totalRate(data.log, data.habits, days, today)

  return (
    <div className="stack">
      <MonthNav month={month} max={today} onChange={setMonth} />
      <Section title="كل العادات هذا الشهر">
        <div className="card stack-s">
          <div className="home-line"><span>أنجزت {num(all.done)} من {num(all.due)}</span><strong>{num(`${all.percent}%`)}</strong></div>
          <Progress label="إنجاز كل العادات" value={all.done} max={all.due} />
          <Ranks label="نسبة كل عادة" max={100} format={(value) => `${value}%`} data={data.habits.map((item) => ({ key: item.id, label: item.name, value: rate(data.log, item, days, today).percent }))} />
        </div>
      </Section>
      <Section title="تقرير العادة">
        <div className="stack-s">
          <ToolChoice label="العادة" options={data.habits.map((item) => ({ value: item.id, label: item.name }))} value={habit.id} onChange={setChosen} />
          <StatTiles
            items={[
              { label: 'هذا الأسبوع', value: `${weekRate.done} من ${weekRate.due}` },
              { label: 'الشهر المعروض', value: `${monthRate.percent}%`, hint: `${monthRate.done} من ${monthRate.due}` },
              { label: 'أيام متتالية', value: streak(data.log, habit, today) },
            ]}
          />
          <div className="card">
            <Bars
              label={`إنجاز ${habit.name} حسب الأسبوع`}
              data={[0, 1, 2, 3, 4].map((index) => days.slice(index * 7, index * 7 + 7)).filter((part) => part.length).map((part) => ({
                key: part[0],
                label: `${Number(part[0].slice(8))}-${Number(part.at(-1).slice(8))}`,
                value: part.filter((day) => isDone(data.log, habit, day)).length,
                highlight: part.includes(today),
              }))}
            />
          </div>
        </div>
      </Section>
    </div>
  )
}

export function Home() {
  const [data, update, ready] = useHabits()
  const { today } = useDates()
  if (!ready) return null
  if (data.habits.length === 0) return <p className="muted">لم تضف عادة بعد.</p>
  return <TodayList data={data} update={update} today={today} limit={4} />
}

export function useHeadline() {
  const [data] = useHabits()
  const { today } = useDates()
  const due = data.habits.filter((habit) => isDue(habit, today))
  if (!due.length) return null
  return { big: num(`${due.filter((habit) => isDone(data.log, habit, today)).length} من ${due.length}`), note: 'من عادات اليوم' }
}

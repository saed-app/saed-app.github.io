import { RepeatIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { ByDay } from '../../components/Upcoming.jsx'
import { Check, DayPicker, Empty, Field, FormSheet, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { countOf, WORDS } from '../../core/words.js'
import { addDays, atTime, formatTime, nextRepeat, toDay, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { useIsLaptop } from '../../core/viewport.js'
import { REPEATS } from '../tasks/logic.js'

// { id, text, day, time, repeat, setAt, doneAt }، و day أول يوم في التكرار ولا يتغير
export const DATA = { key: 'tool:reminders', defaults: { items: [], time: '09:00' } }

const SPAN = { daily: 1, weekly: 7, monthly: 31, yearly: 366 }

// اليوم الذي سيأتي فيه التذكير القادم، أو يومه الأصلي إن كان مرة واحدة
export function nextDay({ day, time, repeat }, now) {
  if (!repeat || atTime(day, time) > now) return day
  const today = toDay(new Date(now))
  const next = nextRepeat(day, repeat, addDays(today, -1))
  return atTime(next, time) > now ? next : nextRepeat(day, repeat, today)
}

// آخر مرة حان فيها وقته، أو null إن لم يحن بعد
export function lastTime(item, now) {
  const { day, time, repeat } = item
  if (atTime(day, time) > now) return null
  if (!repeat) return atTime(day, time)
  const next = nextDay(item, now)
  const before = nextRepeat(day, repeat, addDays(next, -SPAN[repeat] - 1))
  return atTime(before === next ? day : before, time)
}

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }, days) =>
  items.filter((item) => !item.doneAt).flatMap((item) => (item.repeat ? [nextDay(item, Date.now()), ...days] : [item.day]).map((day) => atTime(day, item.time)))

export function alerts({ items }, now) {
  return items
    .filter((item) => !item.doneAt)
    .map((item) => ({ item, at: lastTime(item, now) }))
    .filter(({ item, at }) => at !== null && at >= item.setAt - 60000)
    .map(({ item, at }) => ({ id: `reminder:${item.id}:${at}`, at, title: item.text, text: item.repeat ? REPEATS.find((option) => option.value === item.repeat).label : 'حان وقته.' }))
}

const sorted = (items, now) =>
  items.filter((item) => !item.doneAt).map((item) => ({ ...item, next: nextDay(item, now) })).sort((a, b) => a.next.localeCompare(b.next) || a.time.localeCompare(b.time))

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('reminders')
  const { today, relativeDay } = useDates()
  const isLaptop = useIsLaptop()
  const now = Date.now()
  // إذا مضى الوقت المعتاد اليوم فالتذكير الجديد لغد
  const create = () => open({ id: null, text: '', day: atTime(today, data.time) > Date.now() ? today : addDays(today, 1), time: data.time, repeat: null })
  useToolAdd(create)
  if (!ready) return null

  const all = sorted(data.items, now)
  const missed = all.filter((item) => atTime(item.next, item.time) <= now)
  const coming = all.filter((item) => atTime(item.next, item.time) > now)
  const late = draft && !draft.repeat && atTime(draft.day, draft.time) <= now

  function finish(item) {
    update((state) => ({ items: patchItem(state.items, item.id, { doneAt: Date.now() }) }))
    showToast('تم.', () => update((state) => ({ items: patchItem(state.items, item.id, { doneAt: null }) })))
  }

  function save() {
    const item = { ...draft, text: draft.text.trim(), setAt: Date.now() }
    update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId(), doneAt: null }] }))
    close()
  }

  const rows = (items, showDay = true) => (
    <ul className="list">
      {items.map((item) => (
        <li className="item" key={item.id}>
          {!item.repeat && <Check checked={false} label={`تم: ${item.text}`} onChange={() => finish(item)} />}
          <button type="button" className="item-main" onClick={() => open({ id: item.id, text: item.text, day: item.day, time: item.time, repeat: item.repeat })}>
            <span className="item-title">{item.text}</span>
            <span className="item-meta">
              <span>{showDay && `${relativeDay(item.next)}، `}{formatTime(item.time)}</span>
              {item.repeat && <span><RepeatIcon size={15} /> {REPEATS.find((option) => option.value === item.repeat).label}</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )

  const todays = coming.filter((item) => item.next === today)
  const later = coming.filter((item) => item.next > today)
  const missedSection = missed.length > 0 && <Section title="حان وقتها" count={missed.length} className="is-late">{rows(missed)}</Section>

  return (
    <div className="tool-body stack">
      {all.length === 0 && <Empty title="بماذا نذكّرك؟" text="اكتبه واختر وقته، ولو بعد 37 يوماً أو كل شهر." />}
      {all.length > 0 && isLaptop && (
        <div className="with-side">
          <div className="stack">
            {missedSection}
            <Section title="اليوم" count={todays.length || undefined}>{todays.length ? rows(todays, false) : <p className="task-none">لا تذكيرات اليوم.</p>}</Section>
          </div>
          <Section title="القادمة" count={later.length || undefined} className="side-column">{later.length ? <ByDay items={later} dayOf={(item) => item.next}>{(list) => rows(list, false)}</ByDay> : <p className="task-none">لا شيء قادم.</p>}</Section>
        </div>
      )}
      {!isLaptop && missedSection}
      {!isLaptop && coming.length > 0 && <Section title="القادمة" count={coming.length}>{rows(coming)}</Section>}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل التذكير' : 'تذكير جديد'}
          draft={draft}
          canSave={Boolean(draft.text.trim()) && !late}
          onClose={close}
          onSave={save}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف التذكير.'); close() } : undefined}
        >
          <Field label="ذكّرني بـ"><TextInput data-autofocus placeholder="تجديد العقد" maxLength={160} value={draft.text} onChange={(event) => patch({ text: event.target.value })} /></Field>
          <DayPicker label="اليوم" value={draft.day} onChange={(day) => patch({ day })} />
          <Field label="الساعة" hint={late ? 'هذا الوقت مضى. اختر وقتاً قادماً.' : undefined}><input type="time" className="field" value={draft.time} onChange={(event) => event.target.value && patch({ time: event.target.value })} /></Field>
          <Field label="التكرار" group><ToolChoice label="التكرار" options={REPEATS} value={draft.repeat} onChange={(repeat) => patch({ repeat })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="الوقت المعتاد" hint="يظهر جاهزاً في كل تذكير جديد"><input type="time" className="field" aria-label="الوقت المعتاد" value={data.time} onChange={(event) => event.target.value && update({ time: event.target.value })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const open = sorted(items, Date.now())
  return <StatTiles items={[{ label: 'في 7 أيام', value: open.filter((item) => item.next >= today && item.next < addDays(today, 7)).length }, { label: 'متكررة', value: open.filter((item) => item.repeat).length }, { label: 'انتهت', value: items.length - open.length }]} />
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const next = sorted(data.items, Date.now()).filter((item) => item.next <= today)
  if (!next.length) return <p className="muted">لا تذكيرات اليوم.</p>
  return <ul className="stack-s">{next.map((item) => <li key={item.id}><span className="item-title">{item.text}</span><span className="item-meta">{formatTime(item.time)}</span></li>)}</ul>
}

export const todayCount = ({ items }, today) => [sorted(items, Date.now()).filter((item) => item.next <= today).length, 'reminder']

export function useHeadline() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const [count, word] = todayCount(data, today)
  return count ? { big: countOf(count, WORDS[word]), note: 'اليوم' } : null
}

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items }, today) =>
  sorted(items, Date.now()).filter((item) => item.next > today).map(({ id, next, time, text }) => ({ id, day: next, time, title: text, note: formatTime(time) }))

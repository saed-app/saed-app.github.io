import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { DayPicker, Empty, Field, FormSheet, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { addDays, atTime, daysBetween, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'

// items: { id, title, day, before: كم يوماً قبله نذكّر أو null, setAt }
export const DATA = { key: 'tool:countdown', defaults: { items: [], before: 7 } }

const BEFORE = [{ value: null, label: 'دون تذكير' }, { value: 1, label: 'قبله بيوم' }, { value: 3, label: 'قبله بـ3 أيام' }, { value: 7, label: 'قبله بأسبوع' }, { value: 30, label: 'قبله بـ30 يوماً' }]

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => items.filter((item) => item.before !== null).map((item) => atTime(addDays(item.day, -item.before), '09:00'))

export function alerts({ items }, now) {
  return items
    .filter((item) => item.before !== null)
    .map((item) => ({ item, at: atTime(addDays(item.day, -item.before), '09:00') }))
    .filter(({ item, at }) => at <= now && at >= item.setAt - 60000 && now < atTime(addDays(item.day, 1)))
    .map(({ item, at }) => ({ id: `countdown:${item.id}:${at}`, at, title: item.title, text: 'اقترب موعده.' }))
}

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('countdown')
  const { today, formatDay } = useDates()
  const create = () => open({ id: null, title: '', day: addDays(today, 30), before: data.before })
  useToolAdd(create)
  if (!ready) return null

  const sorted = [...data.items].sort((a, b) => a.day.localeCompare(b.day))
  const cards = (items) => (
    <div className="note-grid">
      {items.map((item) => {
        const left = daysBetween(today, item.day)
        return (
          <button type="button" key={item.id} className={`card record-card pressable${left >= 0 && left <= 7 ? ' is-near' : ''}`} onClick={() => open({ id: item.id, title: item.title, day: item.day, before: item.before })}>
            <span className="item-title">{item.title}</span>
            <span className="big-number">{left === 0 ? 'اليوم' : countOf(Math.abs(left), WORDS.day)}</span>
            <span className="item-meta">{formatDay(item.day)}</span>
          </button>
        )
      })}
    </div>
  )
  const next = sorted.filter((item) => item.day >= today)
  const past = sorted.filter((item) => item.day < today).reverse()

  return (
    <div className="tool-body stack">
      {data.items.length === 0 && <Empty title="كم بقي؟" text="موعد تسليم، أو نهاية عقد، أو يوم إطلاق. اكتبه وتابع كم بقي عليه." />}
      {next.length > 0 && cards(next)}
      {past.length > 0 && <Section title="مضت" count={past.length}>{cards(past)}</Section>}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل' : 'موعد مهم'}
          draft={draft}
          canSave={Boolean(draft.title.trim())}
          onClose={close}
          onSave={() => {
            const item = { ...draft, title: draft.title.trim(), setAt: Date.now() }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId() }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف.'); close() } : undefined}
        >
          <Field label="ماذا تنتظر؟"><TextInput data-autofocus placeholder="تسليم المشروع" maxLength={80} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <DayPicker label="يومه" value={draft.day} onChange={(day) => patch({ day })} />
          <Field label="ذكّرني" group><ToolChoice label="ذكّرني" options={BEFORE} value={draft.before} onChange={(before) => patch({ before })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="التذكير المعتاد" hint="للمواعيد الجديدة" wide><ToolChoice label="التذكير المعتاد" options={BEFORE} value={data.before} onChange={(before) => update({ before })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const next = items.filter((item) => item.day >= today)
  return <StatTiles items={[{ label: 'القادمة', value: next.length }, { label: 'خلال 30 يوماً', value: next.filter((item) => item.day <= addDays(today, 30)).length }, { label: 'مضت', value: items.length - next.length }]} />
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const next = data.items.filter((item) => item.day >= today).sort((a, b) => a.day.localeCompare(b.day)).slice(0, 3)
  if (!next.length) return <p className="muted">لا مواعيد تعد لها.</p>
  return <ul className="stack-s">{next.map((item) => <li className="home-line" key={item.id}><span>{item.title}</span><span className="muted">{item.day === today ? 'اليوم' : countOf(daysBetween(today, item.day), WORDS.day)}</span></li>)}</ul>
}

// أقرب يوم تنتظره
export function useHeadline() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const [next] = items.filter((item) => item.day >= today).sort((a, b) => a.day.localeCompare(b.day))
  return next ? { big: next.day === today ? 'اليوم' : `بقي ${countOf(daysBetween(today, next.day), WORDS.day)}`, note: next.title } : null
}

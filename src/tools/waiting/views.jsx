import { num } from '../../core/numerals.js'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { showToast } from '../../components/Toast.jsx'
import { Button, Check, DayPicker, Empty, Field, FormSheet, Ranks, Section, Stats as StatTiles, Stepper, TextInput } from '../../components/ui.jsx'
import { addDays, daysBetween, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countAfter, countOf, WORDS } from '../../core/words.js'
import { askAgain, DATA, openItems, saveWaiting } from './logic.js'

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('waiting')
  const { today, relativeDay } = useDates()
  const create = () => open({ id: null, what: '', who: '', day: addDays(today, data.again) })
  useToolAdd(create)
  if (!ready) return null

  const list = openItems(data.items)
  const setItems = (change) => update((state) => ({ items: change(state.items) }))
  const now = list.filter((item) => item.day <= today)
  const later = list.filter((item) => item.day > today)
  const people = [...new Set(data.items.map((item) => item.who))].slice(-6)

  function arrived(item) {
    setItems((items) => patchItem(items, item.id, { doneDay: today }))
    showToast('وصل الرد.', () => setItems((items) => patchItem(items, item.id, { doneDay: null })))
  }

  const rows = (items) => (
    <ul className="list">
      {items.map((item) => (
        <li className="item" key={item.id}>
          <Check checked={false} label={`وصل الرد: ${item.what}`} onChange={() => arrived(item)} />
          <button type="button" className="item-main" onClick={() => open({ id: item.id, what: item.what, who: item.who, day: item.day })}>
            <span className="item-title"><strong>{item.who}</strong>: {item.what}</span>
            <span className="item-meta">
              <span>{item.since === today ? 'منذ اليوم' : `منذ ${countAfter(daysBetween(item.since, today), WORDS.day)}`}</span>
              {item.asked > 0 && <span>سألته {countAfter(item.asked, WORDS.time)}</span>}
              {item.day > today && <span>المتابعة {relativeDay(item.day)}</span>}
            </span>
          </button>
          {item.day <= today && <Button kind="ghost" onClick={() => setItems((all) => askAgain(all, item.id, today, data.again))}>سألته</Button>}
        </li>
      ))}
    </ul>
  )

  return (
    <div className="tool-body stack">
      {list.length === 0 && <Empty title="لا تنتظر أحداً" text="اكتب ما طلبته من غيرك، ونذكّرك بمتابعته في وقته." />}
      {now.length > 0 && <Section title="تابعها اليوم" count={now.length}>{rows(now)}</Section>}
      {later.length > 0 && <Section title="لم يحن وقتها" count={later.length}>{rows(later)}</Section>}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الطلب' : 'طلب جديد'}
          draft={draft}
          canSave={Boolean(draft.what.trim() && draft.who.trim() && draft.day)}
          onClose={close}
          onSave={() => { setItems((items) => saveWaiting(items, draft, today)); close() }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الطلب.'); close() } : undefined}
        >
          <Field label="ممن تنتظر؟"><TextInput data-autofocus placeholder="الاسم" maxLength={60} value={draft.who} onChange={(event) => patch({ who: event.target.value })} /></Field>
          {!draft.id && people.length > 0 && !draft.who && (
            <div className="tray">{people.map((name) => <button type="button" key={name} className="tray-item pressable" onClick={() => patch({ who: name })}>{name}</button>)}</div>
          )}
          <Field label="ماذا طلبت منه؟"><TextInput placeholder="إرسال العقد" maxLength={160} value={draft.what} onChange={(event) => patch({ what: event.target.value })} /></Field>
          <DayPicker label="ذكّرني بمتابعته" value={draft.day} onChange={(day) => patch({ day })} />
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <>
      <ToolSetting label="المتابعة بعد" hint="المدة المعتادة قبل أن تسأل مرة أخرى">
        <Stepper label="المتابعة بعد" min={1} max={30} format={(value) => countOf(value, WORDS.day)} value={data.again} onChange={(again) => update({ again })} />
      </ToolSetting>
      <ToolSetting label="وقت التذكير"><input type="time" className="field" aria-label="وقت التذكير" value={data.time} onChange={(event) => event.target.value && update({ time: event.target.value })} /></ToolSetting>
    </>
  )
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const done = items.filter((item) => item.doneDay)
  const average = done.length ? Math.round(done.reduce((sum, item) => sum + daysBetween(item.since, item.doneDay), 0) / done.length) : 0
  const people = [...new Set(items.map((item) => item.who))]
    .map((who) => ({ key: who, label: who, value: items.filter((item) => item.who === who && !item.doneDay).length }))
    .filter((row) => row.value).sort((a, b) => b.value - a.value).slice(0, 8)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'تنتظرها الآن', value: items.length - done.length }, { label: 'تأخرت متابعتها', value: openItems(items).filter((item) => item.day < today).length }, { label: 'معدل وصول الرد', value: average, hint: 'بالأيام' }]} />
      <Section title="ممن تنتظر أكثر؟"><div className="card">{people.length ? <Ranks label="الطلبات المفتوحة حسب الشخص" data={people} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const now = openItems(data.items).filter((item) => item.day <= today)
  if (!now.length) return <p className="muted">لا متابعة اليوم.</p>
  return <ul>{now.slice(0, 3).map((item) => <li key={item.id}><span className="item-title"><strong>{item.who}</strong>: {item.what}</span></li>)}</ul>
}

export const todayCount = ({ items }, today) => [openItems(items).filter((item) => item.day <= today).length, 'followUp']

export function useHeadline() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const open = openItems(data.items).length
  const [now] = todayCount(data, today)
  return open ? { big: countOf(open, WORDS.request), note: now ? `بانتظار رد غيرك، والمتابعة اليوم ${num(now)}` : 'بانتظار رد غيرك' } : null
}

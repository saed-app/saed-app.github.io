import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, FormSheet, Ranks, SearchField, Section, Stats as StatTiles, Stepper, TextArea, TextInput } from '../../components/ui.jsx'
import { showToast } from '../../components/Toast.jsx'
import { atTime, daysBetween, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'

// items: { id, name, company, phone, email, note, last: آخر يوم تواصلت معه، stage: مرحلته أو null، next: يوم المتابعة القادمة أو null، nextSetAt }
export const DATA = { key: 'tool:contacts', defaults: { items: [], quiet: 30 } }

const EMPTY = { id: null, name: '', company: '', phone: '', email: '', note: '', last: null, stage: null, next: null }

export const STAGES = [
  { value: 'new', label: 'جديد' },
  { value: 'offer', label: 'وصله العرض' },
  { value: 'deal', label: 'اتفقنا' },
  { value: 'lost', label: 'لم نتفق' },
]
const stageName = (stage) => STAGES.find((item) => item.value === stage)?.label

export const phoneLink = (phone) => `tel:${phone.replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x660).replace(/[^\d+]/g, '')}`
export const followUps = (items, today) => items.filter((item) => item.next && item.next <= today).sort((a, b) => a.next.localeCompare(b.next))

// أوقات تذكيراتها، ليجدولها الجوال قبل حلولها (انظر components/PhoneAlerts.jsx)
export const alertTimes = ({ items }) => items.filter((item) => item.next).map((item) => atTime(item.next, '09:00'))

export const alerts = ({ items }, now) =>
  items
    .filter((item) => item.next)
    .map((item) => ({ item, at: atTime(item.next, '09:00') }))
    // ما حُدد بعد وقت تذكيره لا يحتاج تذكيراً
    .filter(({ item, at }) => at <= now && at >= (item.nextSetAt ?? 0) - 60000)
    .map(({ item, at }) => ({ id: `contact:${item.id}:${at}`, at, title: `تابع ${item.name}`, text: item.company || 'حان موعد المتابعة.' }))

export const quietOnes = (items, today, days) => items.filter((item) => item.last && daysBetween(item.last, today) >= days).sort((a, b) => a.last.localeCompare(b.last))

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('contacts')
  const { today, relativeDay } = useDates()
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState(null)
  const create = () => open(EMPTY)
  useToolAdd(create)
  if (!ready) return null
  const inStage = (value) => data.items.filter((item) => item.stage === value).length
  const stages = STAGES.filter(({ value }) => inStage(value) > 0)
  const chosen = stages.some(({ value }) => value === stage) ? stage : null
  const shown = data.items.filter((item) => (!chosen || item.stage === chosen) && `${item.name} ${item.company} ${item.phone} ${item.note}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, 'ar'))

  function met(item) {
    update((state) => ({ items: patchItem(state.items, item.id, { last: today, ...(item.next && item.next <= today ? { next: null } : {}) }) }))
    showToast(`سجلنا تواصلك مع ${item.name} اليوم.`, () => update((state) => ({ items: patchItem(state.items, item.id, { last: item.last, next: item.next ?? null }) })))
  }

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="من تتعامل معهم" text="أضف العميل أو المورد، وما اتفقتم عليه، وآخر مرة تواصلتم فيها." />
      ) : (
        <>
          <SearchField label="ابحث بالاسم أو الشركة" value={query} onChange={setQuery} />
          {stages.length > 0 && (
            <div className="chips-scroll">
              <ToolChoice label="المرحلة" options={[{ value: null, label: 'الكل' }, ...stages.map(({ value, label }) => ({ value, label: `${label} ${num(inStage(value))}` }))]} value={chosen} onChange={setStage} />
            </div>
          )}
          {shown.length === 0 && <p className="muted">لا أحد بهذا الاسم.</p>}
          <div className="note-grid">
            {shown.map((item) => (
              <article className="card contact" key={item.id}>
                <button type="button" className="item-main" onClick={() => open({ ...EMPTY, ...item })}>
                  <strong className="item-title">{item.name}</strong>
                  {(item.company || item.stage) && <span className="item-meta">{item.company && <span>{item.company}</span>}{item.stage && <span className="chip">{stageName(item.stage)}</span>}</span>}
                  {item.note && <span className="muted keep-lines">{item.note}</span>}
                  {item.next && <span><span className={item.next <= today ? 'marker' : undefined}>المتابعة {relativeDay(item.next)}</span></span>}
                  <span className="item-meta">{item.last ? `آخر تواصل: ${relativeDay(item.last)}` : 'لم تسجل تواصلاً بعد'}</span>
                </button>
                <div className="wrap">
                  {item.phone && <a className="btn is-ghost pressable" href={phoneLink(item.phone)}>اتصل</a>}
                  {item.email && <a className="btn is-ghost pressable" href={`mailto:${encodeURIComponent(item.email).replace('%40', '@')}`}>راسله</a>}
                  {item.last !== today && <Button kind="ghost" onClick={() => met(item)}>تواصلت اليوم</Button>}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل' : 'شخص جديد'}
          draft={draft}
          canSave={Boolean(draft.name.trim())}
          onClose={close}
          onSave={() => {
            const item = { ...draft, name: draft.name.trim(), company: draft.company.trim(), phone: draft.phone.trim(), email: draft.email.trim(), note: draft.note.trim(), ...(data.items.find((old) => old.id === draft.id)?.next === draft.next ? {} : { nextSetAt: Date.now() }) }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId() }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف.'); close() } : undefined}
        >
          <Field label="الاسم"><TextInput data-autofocus={draft.id ? undefined : true} maxLength={80} value={draft.name} onChange={(event) => patch({ name: event.target.value })} /></Field>
          <Field label="الشركة أو العمل"><TextInput placeholder="اختياري" maxLength={80} value={draft.company} onChange={(event) => patch({ company: event.target.value })} /></Field>
          <Field label="المرحلة" group><ToolChoice label="المرحلة" options={[{ value: null, label: 'بلا مرحلة' }, ...STAGES]} value={draft.stage} onChange={(value) => patch({ stage: value })} /></Field>
          <DayPicker allowNone label="المتابعة القادمة" value={draft.next} onChange={(next) => patch({ next })} />
          <Field label="الجوال"><TextInput type="tel" dir="ltr" maxLength={24} value={draft.phone} onChange={(event) => patch({ phone: event.target.value })} /></Field>
          <Field label="البريد"><TextInput type="email" dir="ltr" maxLength={120} value={draft.email} onChange={(event) => patch({ email: event.target.value })} /></Field>
          <Field label="ملاحظات"><TextArea placeholder="ما اتفقتم عليه، أو ما يهمه" value={draft.note} onChange={(event) => patch({ note: event.target.value })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="أظهر من لم أتواصل معه منذ" hint="بعدها يظهر الاسم في الرئيسية"><Stepper label="أظهر من لم أتواصل معه منذ" min={7} max={180} step={1} format={(value) => countOf(value, WORDS.day)} value={data.quiet} onChange={(quiet) => update({ quiet })} /></ToolSetting>
}

export function Stats() {
  const [{ items, quiet }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const late = quietOnes(items, today, quiet)
  const stages = STAGES.map(({ value, label }) => ({ label, value: items.filter((item) => item.stage === value).length })).filter((row) => row.value)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'الأسماء', value: items.length }, { label: 'تواصلت معهم هذا الأسبوع', value: items.filter((item) => item.last && daysBetween(item.last, today) < 7).length }, { label: 'حان موعد متابعتهم', value: followUps(items, today).length }]} />
      {stages.length > 0 && <Section title="حسب المرحلة"><div className="card"><Ranks label="الأسماء حسب المرحلة" data={stages} /></div></Section>}
      <Section title="طال الانقطاع بالأيام"><div className="card">{late.length ? <Ranks label="الأيام منذ آخر تواصل" data={late.slice(0, 8).map((item) => ({ key: item.id, label: item.name, value: daysBetween(item.last, today) }))} /> : <p className="muted">لا أحد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today, relativeDay } = useDates()
  if (!ready) return null
  const now = followUps(data.items, today)
  // من حددت له متابعة قادمة لا يُحسب منقطعاً
  const late = quietOnes(data.items, today, data.quiet).filter((item) => !item.next)
  const people = [...now, ...late].slice(0, 3)
  if (!people.length) return <p className="muted">لا متابعة اليوم.</p>
  return <ul className="stack-s">{people.map((item) => <li key={item.id}><span className="item-title">{item.name}</span><span className="item-meta">{item.next ? `المتابعة ${relativeDay(item.next)}` : `آخر تواصل: ${relativeDay(item.last)}`}</span></li>)}</ul>
}

export const todayCount = ({ items }, today) => [followUps(items, today).length, 'followUp']

export function useHeadline() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const [count, word] = todayCount(data, today)
  return count ? { big: countOf(count, WORDS[word]), note: 'عليك اليوم' } : null
}

// للأيام القادمة في الرئيسية على اللابتوب (انظر components/Upcoming.jsx)
export const nextDays = ({ items }, today) => items.filter((item) => item.next > today).map(({ id, next, name }) => ({ id, day: next, title: name, note: 'متابعة' }))

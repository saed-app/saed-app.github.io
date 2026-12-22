import { useState } from 'react'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Empty, Field, FormSheet, Ranks, SearchField, Section, Stats as StatTiles, Stepper, TextArea, TextInput } from '../../components/ui.jsx'
import { showToast } from '../../components/Toast.jsx'
import { daysBetween, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'

// items: { id, name, company, phone, email, note, last: آخر يوم تواصلت معه }
export const DATA = { key: 'tool:contacts', defaults: { items: [], quiet: 30 } }

const EMPTY = { id: null, name: '', company: '', phone: '', email: '', note: '', last: null }

export const phoneLink = (phone) => `tel:${phone.replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x660).replace(/[^\d+]/g, '')}`
export const quietOnes = (items, today, days) => items.filter((item) => item.last && daysBetween(item.last, today) >= days).sort((a, b) => a.last.localeCompare(b.last))

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('contacts')
  const { today, relativeDay } = useDates()
  const [query, setQuery] = useState('')
  const create = () => open(EMPTY)
  useToolAdd(create)
  if (!ready) return null
  const shown = data.items.filter((item) => `${item.name} ${item.company} ${item.phone} ${item.note}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, 'ar'))

  function met(item) {
    update((state) => ({ items: patchItem(state.items, item.id, { last: today }) }))
    showToast(`سجلنا تواصلك مع ${item.name} اليوم.`, () => update((state) => ({ items: patchItem(state.items, item.id, { last: item.last }) })))
  }

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="من تتعامل معهم" text="أضف العميل أو المورد، وما اتفقتم عليه، وآخر مرة تواصلتم فيها." action="أضف شخصاً" onAction={create} />
      ) : (
        <>
          <SearchField label="ابحث بالاسم أو الشركة" value={query} onChange={setQuery} />
          {shown.length === 0 && <p className="muted">لا أحد بهذا الاسم.</p>}
          <div className="note-grid">
            {shown.map((item) => (
              <article className="card contact" key={item.id}>
                <button type="button" className="item-main" onClick={() => open(item)}>
                  <strong className="item-title">{item.name}</strong>
                  {item.company && <span className="item-meta">{item.company}</span>}
                  {item.note && <span className="muted keep-lines">{item.note}</span>}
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
            const item = { ...draft, name: draft.name.trim(), company: draft.company.trim(), phone: draft.phone.trim(), email: draft.email.trim(), note: draft.note.trim() }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId() }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف.'); close() } : undefined}
        >
          <Field label="الاسم"><TextInput data-autofocus={draft.id ? undefined : true} maxLength={80} value={draft.name} onChange={(event) => patch({ name: event.target.value })} /></Field>
          <Field label="الشركة أو العمل"><TextInput placeholder="اختياري" maxLength={80} value={draft.company} onChange={(event) => patch({ company: event.target.value })} /></Field>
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
  return <ToolSetting label="متى يطول الانقطاع؟" hint="بعدها يظهر الاسم في الرئيسية"><Stepper label="متى يطول الانقطاع؟" min={7} max={180} step={1} format={(value) => countOf(value, WORDS.day)} value={data.quiet} onChange={(quiet) => update({ quiet })} /></ToolSetting>
}

export function Stats() {
  const [{ items, quiet }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const late = quietOnes(items, today, quiet)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'الأسماء', value: items.length }, { label: 'تواصلت معهم هذا الأسبوع', value: items.filter((item) => item.last && daysBetween(item.last, today) < 7).length }]} />
      <Section title="طال الانقطاع بالأيام"><div className="card">{late.length ? <Ranks label="الأيام منذ آخر تواصل" data={late.slice(0, 8).map((item) => ({ key: item.id, label: item.name, value: daysBetween(item.last, today) }))} /> : <p className="muted">لا أحد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today, relativeDay } = useDates()
  if (!ready) return null
  const late = quietOnes(data.items, today, data.quiet).slice(0, 2)
  if (!late.length) return <p className="muted">لا أحد طال انقطاعك عنه.</p>
  return <ul className="stack-s">{late.map((item) => <li key={item.id}><span className="item-title">{item.name}</span><span className="item-meta">آخر تواصل: {relativeDay(item.last)}</span></li>)}</ul>
}

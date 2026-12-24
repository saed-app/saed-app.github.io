import { ProjectField, ProjectName } from '../../components/ProjectField.jsx'
import { showToast } from '../../components/Toast.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, FormSheet, NamesEditor, Ranks, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { addDays, useDates } from '../../core/dates.js'
import { useOpened } from '../../core/projects.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { formatNumber } from '../../core/words.js'
import { BEFORE, byDay, DATA, emptyRenewal, goodAmount, isNear, leftText, nextDay, PERIODS, renew, saveRenewal, yearCost } from './logic.js'

const useRenewals = () => useToolData(DATA.key, DATA.defaults)

function CostField({ currency, value, onChange }) {
  return (
    <Field label={`التكلفة (${currency})`} hint={goodAmount(value) ? undefined : 'اكتب المبلغ أرقاماً فقط'}>
      <TextInput inputMode="decimal" placeholder="اختياري" maxLength={12} value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  )
}

export function Page() {
  const [data, update, ready] = useRenewals()
  const { draft, open, patch, close } = useDraft('renewals')
  const { today, formatDay } = useDates()
  const edit = ({ id, title, category, day, months, before, amount, note, project }) => open({ id, title, category, day, months, before, amount: amount ? String(amount) : '', note, project: project ?? null })
  useToolAdd(() => open(emptyRenewal(today, data)))
  useOpened((id) => { const item = data.items.find((other) => other.id === id); if (item) edit(item) })
  if (!ready) return null

  const items = byDay(data.items)
  const ended = items.filter((item) => item.day < today)
  const near = items.filter((item) => item.day >= today && isNear(item, today))
  const later = items.filter((item) => item.day >= today && !isNear(item, today))
  const names = draft?.category && !data.categories.includes(draft.category) ? [...data.categories, draft.category] : data.categories

  function save() {
    const old = data.items.find((item) => item.id === draft.renew)
    update((state) => ({ items: renew(state.items, old.id, { until: draft.day, amount: draft.amount }, today) }))
    close()
    showToast(`تم التجديد حتى ${formatDay(draft.day)}.`, () => update((state) => ({ items: state.items.map((item) => (item.id === old.id ? old : item)) })))
  }

  const rows = (list, marked) => (
    <ul className="list">
      {list.map((item) => (
        <li className="item" key={item.id}>
          <button type="button" className="item-main" onClick={() => edit(item)}>
            <span className="item-title"><span className={marked ? 'marker' : undefined}>{item.title}</span></span>
            <span>{leftText(item.day, today)}</span>
            <span className="item-meta">
              <span>{formatDay(item.day)}</span>
              <span>{item.category}</span>
              {item.amount > 0 && <span>{formatNumber(item.amount)} {data.currency}</span>}
              <ProjectName id={item.project} />
            </span>
          </button>
          {isNear(item, today) && <Button kind="ghost" aria-label={`جددته: ${item.title}`} onClick={() => open({ renew: item.id, title: item.title, day: nextDay(item, today), amount: item.amount ? String(item.amount) : '' })}>جددته</Button>}
        </li>
      ))}
    </ul>
  )

  return (
    <div className="tool-body stack">
      {items.length === 0 && <Empty title="ما الذي ينتهي قريباً؟" text="السجل التجاري، أو رخصة، أو إقامة، أو عقد إيجار. اكتب تاريخ انتهائه، ونذكّرك قبله." />}
      {items.length > 0 && (
        <div className="sides">
          {ended.length > 0 && <Section title="انتهت" count={ended.length} className="is-late">{rows(ended, true)}</Section>}
          {near.length > 0 && <Section title="حان وقت تجديدها" count={near.length}>{rows(near)}</Section>}
          {later.length > 0 && <Section title="ما زالت سارية" count={later.length}>{rows(later)}</Section>}
        </div>
      )}

      {draft?.renew && (
        <FormSheet title={`تجديد: ${draft.title}`} draft={draft} saveLabel="جددته" canSave={goodAmount(draft.amount)} onClose={close} onSave={save}>
          <DayPicker label="ينتهي بعد التجديد في" value={draft.day} onChange={(day) => patch({ day })} />
          <CostField currency={data.currency} value={draft.amount} onChange={(amount) => patch({ amount })} />
        </FormSheet>
      )}
      {draft && !draft.renew && (
        <FormSheet
          title={draft.id ? 'تعديل' : 'تجديد جديد'}
          draft={draft}
          canSave={Boolean(draft.title.trim()) && goodAmount(draft.amount)}
          onClose={close}
          onSave={() => { update((state) => ({ items: saveRenewal(state.items, draft) })); close() }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف.'); close() } : undefined}
        >
          <Field label="ما الذي ينتهي؟"><TextInput data-autofocus={draft.id ? undefined : true} placeholder="السجل التجاري" maxLength={80} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <Field label="النوع" group><ToolChoice label="النوع" options={names.map((name) => ({ value: name, label: name }))} value={draft.category} onChange={(category) => patch({ category })} /></Field>
          <DayPicker label="تاريخ الانتهاء" value={draft.day} onChange={(day) => patch({ day })} />
          <Field label="يتجدد كل" group><ToolChoice label="يتجدد كل" options={PERIODS} value={draft.months} onChange={(months) => patch({ months })} /></Field>
          <Field label="ذكّرني" group><ToolChoice label="ذكّرني" options={BEFORE} value={draft.before} onChange={(before) => patch({ before })} /></Field>
          <CostField currency={data.currency} value={draft.amount} onChange={(amount) => patch({ amount })} />
          <Field label="تفاصيل"><TextArea placeholder="رقمه، أو أين تجدده" value={draft.note} onChange={(event) => patch({ note: event.target.value })} /></Field>
          <ProjectField value={draft.project} onChange={(project) => patch({ project })} />
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useRenewals()
  return (
    <>
      <ToolSetting label="التذكير المعتاد" hint="لما تضيفه من الآن" wide><ToolChoice label="التذكير المعتاد" options={BEFORE} value={data.before} onChange={(before) => update({ before })} /></ToolSetting>
      <ToolSetting label="العملة"><TextInput aria-label="العملة" maxLength={12} value={data.currency} onChange={(event) => update({ currency: event.target.value })} /></ToolSetting>
      <ToolSetting label="الأنواع" hint="ما أضفته من قبل يبقى كما هو" wide><NamesEditor label="نوع جديد" placeholder="نوع جديد" names={data.categories} onChange={(categories) => update({ categories })} /></ToolSetting>
    </>
  )
}

export function Stats() {
  const [{ items, currency }] = useRenewals()
  const { today, relativeDay } = useDates()
  const costs = [...new Set(items.map((item) => item.category))]
    .map((label) => ({ label, value: yearCost(items.filter((item) => item.category === label)) }))
    .filter((row) => row.value).sort((a, b) => b.value - a.value)
  const done = items.flatMap((item) => item.history.map((entry) => ({ ...entry, title: item.title }))).sort((a, b) => b.day.localeCompare(a.day)).slice(0, 10)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'تنتهي خلال 30 يوماً', value: items.filter((item) => item.day >= today && item.day <= addDays(today, 30)).length },
          { label: 'انتهت ولم تجدد', value: items.filter((item) => item.day < today).length },
          { label: 'كل ما تتابعه', value: items.length },
          { label: 'تكلفتها في السنة', value: formatNumber(yearCost(items)), hint: currency },
        ]}
      />
      {costs.length > 0 && <Section title="التكلفة في السنة"><div className="card"><Ranks label="التكلفة حسب النوع" format={formatNumber} data={costs} /></div></Section>}
      <Section title="ما جددته">
        {done.length ? (
          <ul className="list">{done.map((entry) => <li className="item" key={entry.id}><span className="grow"><span className="item-title">{entry.title}</span><span className="item-meta">{relativeDay(entry.day)}</span></span>{entry.amount > 0 && <span className="item-end">{formatNumber(entry.amount)}</span>}</li>)}</ul>
        ) : <p className="muted">لا شيء هنا بعد.</p>}
      </Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useRenewals()
  const { today } = useDates()
  if (!ready) return null
  const now = byDay(data.items).filter((item) => isNear(item, today)).slice(0, 3)
  if (!now.length) return <p className="muted">لا شيء يحتاج تجديداً.</p>
  return <ul className="stack-s">{now.map((item) => <li className="home-line" key={item.id}><span>{item.title}</span><span className="muted">{leftText(item.day, today)}</span></li>)}</ul>
}

export const todayCount = ({ items }, today) => [items.filter((item) => isNear(item, today)).length, 'renewal']

// أقرب ما ينتهي
export function useHeadline() {
  const [{ items }] = useRenewals()
  const { today } = useDates()
  const [next] = byDay(items)
  return next ? { big: leftText(next.day, today), note: next.title } : null
}

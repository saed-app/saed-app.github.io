import { useState } from 'react'
import { ChevronStartIcon, CloseIcon } from '../../components/Icons.jsx'
import { ProjectField, ProjectName } from '../../components/ProjectField.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, FormSheet, IconAction, Ranks, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { daysBetween, useDates } from '../../core/dates.js'
import { useOpened } from '../../core/projects.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countAfter, formatNumber, WORDS } from '../../core/words.js'
import { validAmount } from '../expenses/logic.js'
import { addPayment, byPerson, DATA, emptyDue, KINDS, leftOf, openDues, paidInMonth, paidOf, saveDue, settledDues, totalLeft } from './logic.js'

const useDues = () => useToolData(DATA.key, DATA.defaults)

function AmountField({ label, currency, value, onChange, autoFocus }) {
  return (
    <Field label={`${label} (${currency})`} hint={value && !validAmount(value) ? 'اكتب المبلغ أرقاماً فقط' : undefined}>
      <TextInput data-autofocus={autoFocus || undefined} className="amount-field" inputMode="decimal" placeholder="0" maxLength={12} value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  )
}

export function Page() {
  const [data, update, ready] = useDues()
  const { draft, open, patch, close } = useDraft('dues')
  const { today, relativeDay } = useDates()
  const [showSettled, setShowSettled] = useState(false)
  const edit = ({ id, kind, who, amount, day, note, project, payments }) => open({ id, kind, who, amount: String(amount), day, note, project: project ?? null, payments })
  useToolAdd(() => open(emptyDue()))
  useOpened((id) => { const item = data.items.find((other) => other.id === id); if (item) edit(item) })
  if (!ready) return null

  const settled = settledDues(data.items)
  const people = [...new Set(data.items.map((item) => item.who))].slice(-6)
  const money = (value) => `${formatNumber(value)} ${data.currency}`

  function pay() {
    const before = data.items
    const next = addPayment(before, draft.pay, draft.amount, draft.day)
    update({ items: next })
    close()
    const item = next.find((other) => other.id === draft.pay)
    showToast(leftOf(item) ? `تم تسجيل الدفعة، وبقي ${money(leftOf(item))}.` : 'اكتمل المبلغ.', () => update((state) => ({ items: state.items.map((other) => (other.id === item.id ? before.find((old) => old.id === item.id) : other)) })))
  }

  const row = (item) => {
    const left = leftOf(item)
    const late = left > 0 && item.day && item.day < today
    return (
      <li className="item" key={item.id}>
        <button type="button" className="item-main" onClick={() => edit(item)}>
          <span className="item-title"><span className={late ? 'marker' : undefined}>{item.who}</span></span>
          <span className="item-meta">
            {left > 0 && item.day && <span>{late ? `متأخر منذ ${countAfter(daysBetween(item.day, today), WORDS.day)}` : `موعده ${relativeDay(item.day)}`}</span>}
            {left > 0 && item.payments.length > 0 && <span>{item.kind === 'in' ? 'وصلك' : 'سددت'} {formatNumber(paidOf(item))} من {formatNumber(item.amount)}</span>}
            {item.note && <span>{item.note}</span>}
            <ProjectName id={item.project} />
          </span>
        </button>
        <span className="item-end">{formatNumber(left || item.amount)}</span>
        {left > 0 && <Button kind="ghost" aria-label={`سجّل دفعة: ${item.who}`} onClick={() => open({ pay: item.id, who: item.who, amount: String(left), day: today })}>سجّل دفعة</Button>}
      </li>
    )
  }

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="كم لك وكم عليك؟" text="اكتب المبلغ وصاحبه وموعده، وسجّل الدفعات حتى يكتمل." />
      ) : (
        <>
          <div className="sides">
            {KINDS.map(({ value, label }) => {
              const list = openDues(data.items, value)
              return list.length > 0 && <Section key={value} title={label} count={list.length}><ul className="list">{list.map(row)}</ul></Section>
            })}
          </div>
          {settled.length > 0 && (
            <div>
              <button type="button" className="fold" aria-expanded={showSettled} onClick={() => setShowSettled(!showSettled)}><ChevronStartIcon size={18} />المكتملة ({settled.length})</button>
              {showSettled && <ul className="list">{settled.map(row)}</ul>}
            </div>
          )}
        </>
      )}

      {draft?.pay && (
        <FormSheet title={`دفعة: ${draft.who}`} draft={draft} canSave={validAmount(draft.amount)} onClose={close} onSave={pay}>
          <AmountField autoFocus label="كم دفع أو دفعت؟" currency={data.currency} value={draft.amount} onChange={(amount) => patch({ amount })} />
          <DayPicker past label="اليوم" value={draft.day} onChange={(day) => patch({ day })} />
        </FormSheet>
      )}
      {draft && !draft.pay && (
        <FormSheet
          title={draft.id ? 'تعديل المبلغ' : 'مبلغ جديد'}
          draft={draft}
          canSave={Boolean(draft.who.trim()) && validAmount(draft.amount)}
          onClose={close}
          onSave={() => { update((state) => ({ items: saveDue(state.items, draft) })); close() }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف.'); close() } : undefined}
        >
          <Field label="المبلغ" group><ToolChoice label="لك أو عليك" options={KINDS} value={draft.kind} onChange={(kind) => patch({ kind })} /></Field>
          <Field label="الاسم"><TextInput data-autofocus={draft.id ? undefined : true} placeholder="الشخص أو الشركة" maxLength={80} value={draft.who} onChange={(event) => patch({ who: event.target.value })} /></Field>
          {!draft.id && people.length > 0 && !draft.who && (
            <div className="tray">{people.map((name) => <button type="button" key={name} className="tray-item pressable" onClick={() => patch({ who: name })}>{name}</button>)}</div>
          )}
          <AmountField label="كم؟" currency={data.currency} value={draft.amount} onChange={(amount) => patch({ amount })} />
          <DayPicker allowNone label="موعد الدفع" value={draft.day} onChange={(day) => patch({ day })} />
          <Field label="عن ماذا؟"><TextArea placeholder="اختياري" value={draft.note} onChange={(event) => patch({ note: event.target.value })} /></Field>
          <ProjectField value={draft.project} onChange={(project) => patch({ project })} />
          {draft.payments.length > 0 && (
            <Field label="الدفعات" group>
              <ul className="list">
                {draft.payments.map((payment) => (
                  <li className="item" key={payment.id}>
                    <span className="grow">{relativeDay(payment.day)}</span>
                    <span className="item-end">{formatNumber(payment.amount)}</span>
                    <IconAction label={`حذف دفعة ${formatNumber(payment.amount)}`} onClick={() => patch({ payments: draft.payments.filter((other) => other.id !== payment.id) })}><CloseIcon size={18} /></IconAction>
                  </li>
                ))}
              </ul>
            </Field>
          )}
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useDues()
  return (
    <>
      <ToolSetting label="ذكّرني يوم الدفع" hint="الساعة 9 صباحاً، إن بقي شيء من المبلغ"><Toggle label="ذكّرني يوم الدفع" checked={data.remind} onChange={(remind) => update({ remind })} /></ToolSetting>
      <ToolSetting label="العملة"><TextInput aria-label="العملة" maxLength={12} value={data.currency} onChange={(event) => update({ currency: event.target.value })} /></ToolSetting>
    </>
  )
}

export function Stats() {
  const [{ items, currency }] = useDues()
  const { today } = useDates()
  const late = openDues(items, 'in').filter((item) => item.day && item.day < today)
  const people = (kind) => {
    const data = byPerson(items, kind).slice(0, 8)
    return <div className="card">{data.length ? <Ranks label={KINDS.find((item) => item.value === kind).label} format={formatNumber} data={data} /> : <p className="muted">لا شيء هنا بعد.</p>}</div>
  }
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'بقي لك', value: formatNumber(totalLeft(items, 'in')), hint: currency },
          { label: 'بقي عليك', value: formatNumber(totalLeft(items, 'out')), hint: currency },
          { label: 'وصلك هذا الشهر', value: formatNumber(paidInMonth(items, 'in', today)), hint: currency },
          { label: 'سددت هذا الشهر', value: formatNumber(paidInMonth(items, 'out', today)), hint: currency },
        ]}
      />
      {late.length > 0 && <Section title="تأخروا عليك" count={late.length} className="is-late"><Ranks label="المبالغ المتأخرة" format={formatNumber} data={byPerson(late, 'in')} /></Section>}
      <Section title="لك عند غيرك">{people('in')}</Section>
      <Section title="عليك لغيرك">{people('out')}</Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useDues()
  const { today } = useDates()
  if (!ready) return null
  const now = openDues(data.items).filter((item) => item.day && item.day <= today)
  if (!now.length) return <p className="muted">لا دفعات موعدها اليوم.</p>
  return <ul className="stack-s">{now.slice(0, 3).map((item) => <li className="home-line" key={item.id}><span>{item.who}</span><span className="muted">{item.kind === 'in' ? 'لك' : 'عليك'} {formatNumber(leftOf(item))} {data.currency}</span></li>)}</ul>
}

export const todayCount = ({ items }, today) => [openDues(items).filter((item) => item.day && item.day <= today).length, 'payment']

export function useHeadline() {
  const [{ items, currency }] = useDues()
  const [mine, theirs] = ['in', 'out'].map((kind) => totalLeft(items, kind))
  const money = (value) => `${formatNumber(value)} ${currency}`
  if (mine) return { big: money(mine), note: theirs ? `لك عند غيرك، وعليك ${money(theirs)}` : 'لك عند غيرك' }
  return theirs ? { big: money(theirs), note: 'عليك لغيرك' } : null
}

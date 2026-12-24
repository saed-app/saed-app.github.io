import { useState } from 'react'
import { ProjectField, ProjectName } from '../../components/ProjectField.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, DayPicker, Empty, Field, FormSheet, MonthNav, NamesEditor, Progress, Ranks, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { firstOfMonth, formatMonthName, monthDays, monthKey, useDates } from '../../core/dates.js'
import { useOpened } from '../../core/projects.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { useIsLaptop } from '../../core/viewport.js'
import { formatNumber, parseNumber } from '../../core/words.js'
import { byCategory, byDay, DATA, earnedIn, emptyExpense, inMonth, isIncome, lastMonths, profitOf, saveExpense, spentIn, sum, validAmount } from './logic.js'

const useExpenses = () => useToolData(DATA.key, DATA.defaults)

const KINDS = [
  { value: 'out', label: 'مصروف' },
  { value: 'in', label: 'دخل' },
]

// الربح أو الخسارة، ويظهر لمن سجّل دخلاً فقط
function profitTiles(items, currency) {
  const profit = profitOf(items)
  return [
    { label: 'الدخل', value: formatNumber(sum(earnedIn(items))), hint: currency },
    { label: profit < 0 ? 'الخسارة' : 'الربح', value: formatNumber(Math.abs(profit)), hint: currency },
  ]
}

function Budget({ spent, budget, currency }) {
  if (!budget) return null
  const left = Math.round((budget - spent) * 100) / 100
  return (
    <>
      <Progress label="المصروف من الميزانية" value={spent} max={budget} />
      <p className="muted">{left >= 0 ? `بقي ${formatNumber(left)} ${currency}` : `تجاوزت الميزانية بـ ${formatNumber(-left)} ${currency}`}</p>
    </>
  )
}

export function Page() {
  const [data, update, ready] = useExpenses()
  const { today, relativeDay } = useDates()
  const { draft, open, patch, close } = useDraft('expenses')
  const isLaptop = useIsLaptop()
  const [month, setMonth] = useState(firstOfMonth(today))
  const create = () => open(emptyExpense(today, data.categories[0] ?? 'أخرى'))
  const edit = (item) => open({ id: item.id, kind: isIncome(item) ? 'in' : 'out', amount: String(item.amount), category: item.category, note: item.note, day: item.day, project: item.project ?? null })
  useToolAdd(create)
  useOpened((id) => { const item = data.items.find((other) => other.id === id); if (item) { setMonth(firstOfMonth(item.day)); edit(item) } })
  if (!ready) return null

  const items = inMonth(data.items, month)
  const spent = sum(spentIn(items))
  const earns = data.items.some(isIncome)
  const listOf = (kind) => (kind === 'in' ? data.incomeCategories : data.categories)
  const names = !draft || listOf(draft.kind).includes(draft.category) ? listOf(draft?.kind) : [...listOf(draft.kind), draft.category]

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="كم صرفت هذا الشهر؟" text="سجّل كل مبلغ وقت صرفه، ويظهر لك مجموع الشهر." />
      ) : (
        // على اللابتوب تقرير الشهر نفسه بجانبه، فاختيار الشهر واحد للاثنين
        <div className="with-side">
          <div className="stack">
            <MonthNav month={month} max={today} onChange={setMonth} />
            <div className="card stack-s">
              {/* الشهر الحالي مجموعه في كتلة العنوان */}
              {monthKey(month) !== monthKey(today) && (
                <>
                  <span className="muted">صرفت في {formatMonthName(month)}</span>
                  <span className="big-number">{formatNumber(spent)} {data.currency}</span>
                </>
              )}
              <Budget spent={spent} budget={data.budget} currency={data.currency} />
            </div>
            {earns && !isLaptop && <StatTiles items={profitTiles(items, data.currency)} />}
            {items.length === 0 && <p className="muted">{earns ? 'لا مصروفات ولا دخل في هذا الشهر.' : 'لا مصروفات في هذا الشهر.'}</p>}
            {byDay(items).map((group) => (
              <Section key={group.day} title={relativeDay(group.day)} count={spentIn(group.items).length ? formatNumber(sum(spentIn(group.items))) : undefined}>
                <ul className="list">
                  {group.items.map((item) => (
                    <li className="item" key={item.id}>
                      <button type="button" className="item-main" onClick={() => edit(item)}>
                        <span className="item-title">{item.note || item.category}</span>
                        {(item.note || item.project) && <span className="item-meta">{item.note && <span>{item.category}</span>}<ProjectName id={item.project} /></span>}
                      </button>
                      <span className="item-end">{isIncome(item) ? <span className="ltr-num">+{formatNumber(item.amount)}</span> : formatNumber(item.amount)}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            ))}
          </div>
          {isLaptop && (
            <section className="side-column" aria-label="تقرير الشهر">
              <h2>تقرير الشهر</h2>
              <div className="stack"><Report month={month} /></div>
            </section>
          )}
        </div>
      )}

      {draft && (
        <FormSheet
          title={draft.kind === 'in' ? (draft.id ? 'تعديل الدخل' : 'دخل جديد') : draft.id ? 'تعديل المصروف' : 'مصروف جديد'}
          draft={draft}
          canSave={validAmount(draft.amount)}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, draft.kind === 'in' ? 'تم حذف الدخل.' : 'تم حذف المصروف.'); close() } : undefined}
          onSave={() => { update((state) => ({ items: saveExpense(state.items, draft) })); close() }}
        >
          <Field label="النوع" group><ToolChoice label="النوع" options={KINDS} value={draft.kind ?? 'out'} onChange={(kind) => patch({ kind, category: listOf(kind)[0] ?? 'أخرى' })} /></Field>
          <Field label={`المبلغ (${data.currency})`} hint={draft.amount && !validAmount(draft.amount) ? 'اكتب المبلغ أرقاماً فقط' : undefined}>
            <TextInput data-autofocus className="amount-field" inputMode="decimal" placeholder="0" maxLength={12} value={draft.amount} onChange={(event) => patch({ amount: event.target.value })} />
          </Field>
          <Field label="التصنيف" group>
            <ToolChoice label="التصنيف" options={names.map((name) => ({ value: name, label: name }))} value={draft.category} onChange={(category) => patch({ category })} />
          </Field>
          <Field label={draft.kind === 'in' ? 'من أين؟' : 'على ماذا؟'}>
            <TextInput placeholder="اختياري" maxLength={80} value={draft.note} onChange={(event) => patch({ note: event.target.value })} />
          </Field>
          <ProjectField value={draft.project} onChange={(project) => patch({ project })} />
          <DayPicker past label="اليوم" value={draft.day} onChange={(day) => patch({ day })} />
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useExpenses()
  const [budget, setBudget] = useState(null)
  return (
    <>
      <ToolSetting label="ميزانية الشهر" hint="اتركها 0 إن لم ترد ميزانية">
        <TextInput
          inputMode="decimal"
          aria-label="ميزانية الشهر"
          value={budget ?? String(data.budget)}
          onBlur={() => setBudget(null)}
          onChange={(event) => {
            setBudget(event.target.value)
            const value = event.target.value.trim() === '' ? 0 : parseNumber(event.target.value)
            if (value !== null) update({ budget: value })
          }}
        />
      </ToolSetting>
      <ToolSetting label="العملة">
        <TextInput aria-label="العملة" maxLength={12} value={data.currency} onChange={(event) => update({ currency: event.target.value })} />
      </ToolSetting>
      <ToolSetting label="تصنيفات المصروفات" hint="المصروفات السابقة تبقى كما هي" wide>
        <NamesEditor label="تصنيف جديد" placeholder="تصنيف جديد" names={data.categories} onChange={(categories) => update({ categories })} />
      </ToolSetting>
      <ToolSetting label="تصنيفات الدخل" hint="الدخل السابق يبقى كما هو" wide>
        <NamesEditor label="تصنيف دخل جديد" placeholder="تصنيف جديد" names={data.incomeCategories} onChange={(incomeCategories) => update({ incomeCategories })} />
      </ToolSetting>
    </>
  )
}

// تقرير شهر واحد
function Report({ month }) {
  const [data] = useExpenses()
  const { today } = useDates()
  const all = inMonth(data.items, month)
  const items = spentIn(all)
  const spent = sum(items)
  const income = earnedIn(all)
  const earns = data.items.some(isIncome)
  const days = monthKey(month) === monthKey(today) ? Number(today.slice(8)) : monthDays(month).length
  return (
    <>
      <StatTiles
        items={[
          { label: earns ? 'المصروفات' : 'مجموع الشهر', value: formatNumber(spent), hint: data.currency },
          { label: 'المتوسط في اليوم', value: formatNumber(Math.round(spent / days)), hint: data.currency },
          { label: 'عدد المصروفات', value: items.length },
        ]}
      />
      {earns && <StatTiles items={profitTiles(all, data.currency)} />}
      {items.length > 0 && (
        <Section title={earns ? 'المصروفات حسب التصنيف' : 'حسب التصنيف'}>
          <div className="card"><Ranks label="المصروفات حسب التصنيف" format={formatNumber} data={byCategory(items)} /></div>
        </Section>
      )}
      {income.length > 0 && (
        <Section title="الدخل حسب التصنيف">
          <div className="card"><Ranks label="الدخل حسب التصنيف" format={formatNumber} data={byCategory(income)} /></div>
        </Section>
      )}
      <Section title={earns ? 'مصروفات آخر 6 أشهر' : 'آخر 6 أشهر'}>
        <div className="card">
          <Bars label="المصروفات حسب الشهر" format={(value) => formatNumber(Math.round(value))} data={lastMonths(spentIn(data.items), month).map((item) => ({ key: item.month, value: item.value, label: formatMonthName(item.month), highlight: item.month === month }))} />
        </div>
      </Section>
      {earns && (
        <Section title="ربح آخر 6 أشهر">
          <ul className="list">
            {lastMonths(data.items, month).reverse().map((item) => {
              const profit = profitOf(inMonth(data.items, item.month))
              return <li className="item" key={item.month}><span className="grow">{formatMonthName(item.month)}</span><span className="item-end">{profit < 0 ? `خسارة ${formatNumber(-profit)}` : formatNumber(profit)}</span></li>
            })}
          </ul>
        </Section>
      )}
    </>
  )
}

export function Stats() {
  const { today } = useDates()
  const [month, setMonth] = useState(firstOfMonth(today))
  return (
    <div className="stack">
      <MonthNav month={month} max={today} onChange={setMonth} />
      <Report month={month} />
    </div>
  )
}

export function Home() {
  const [data, , ready] = useExpenses()
  const { today } = useDates()
  if (!ready) return null
  const month = sum(spentIn(inMonth(data.items, today)))
  return (
    <div className="stack-s">
      <div className="home-line"><span>هذا الشهر</span><strong>{formatNumber(month)} {data.currency}</strong></div>
      <Budget spent={month} budget={data.budget} currency={data.currency} />
    </div>
  )
}

export function useHeadline() {
  const [{ items, currency }] = useExpenses()
  const { today } = useDates()
  const month = inMonth(items, today)
  return month.length ? { big: `${formatNumber(sum(spentIn(month)))} ${currency}`, note: 'صرفتها هذا الشهر' } : null
}

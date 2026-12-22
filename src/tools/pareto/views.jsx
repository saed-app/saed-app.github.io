import FillTemplate from '../../components/FillTemplate.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Empty, Field, FormSheet, Section, Stats as StatTiles, Stepper, TextInput } from '../../components/ui.jsx'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { formatNumber, parseNumber } from '../../core/words.js'

export const DATA = { key: 'tool:pareto', defaults: { question: '', items: [], share: 80 } }

// يرتب من الأكبر، ويحدد القليل الذي يصنع أغلب النتيجة
export function analyze(items, share) {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  let before = 0
  return [...items]
    .sort((a, b) => b.value - a.value)
    .map((item) => {
      const vital = total > 0 && item.value > 0 && before < (total * share) / 100 - 1e-9
      before += item.value
      return { ...item, vital, percent: total ? Math.round((item.value / total) * 100) : 0 }
    })
}

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('pareto')
  const create = () => open({ id: null, text: '', value: '' })
  useToolAdd(create)
  if (!ready) return null
  const rows = analyze(data.items, data.share)
  const vital = rows.filter((row) => row.vital)
  const value = draft && parseNumber(draft.value)

  function save() {
    const item = { text: draft.text.trim(), value }
    update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId() }] }))
    close()
  }

  return (
    <div className="tool-body stack">
      <Field label="ماذا تقيس؟">
        <TextInput placeholder="مثل: دخل العملاء، أو سبب التأخير" maxLength={80} value={data.question} onChange={(event) => update({ question: event.target.value })} />
      </Field>
      {rows.length === 0 ? (
        <Empty title="القليل يصنع الكثير" text="اكتب الأسباب أو العملاء أو المنتجات، ومع كل واحد رقمه، لتعرف أين تركز." action="أضف رقماً" onAction={create} />
      ) : (
        <>
          <div className="hero-card is-accent">
            <h2 className="hero-title"><span className="ltr-num">{vital.length}</span> من <span className="ltr-num">{rows.length}</span></h2>
            <p>تصنع {data.share}% من النتيجة على الأقل. ركّز عليها أولاً.</p>
          </div>
          <ul className="list pareto">
            {rows.map((row) => (
              <li key={row.id} className={row.vital ? 'is-vital' : ''}>
                <button type="button" className="item" onClick={() => open({ id: row.id, text: row.text, value: String(row.value) })}>
                  <span className="item-title grow">{row.text}</span>
                  <span className="muted">{formatNumber(row.value)}</span>
                  <span className="item-end">{row.percent}%</span>
                </button>
                <span className="pareto-bar" aria-hidden="true"><span style={{ width: `${rows[0].value ? (row.value / rows[0].value) * 100 : 0}%` }} /></span>
              </li>
            ))}
          </ul>
        </>
      )}
      <FillTemplate toolId="pareto" auto={false} copies spots={[{ value: 'item', label: 'العناصر' }]} onFill={(rows) => update((state) => ({ items: [...state.items, ...rows.map(({ task }) => ({ id: newId(), text: task.text.slice(0, 80), value: 0 }))] }))} />
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل' : 'إضافة'}
          draft={draft}
          canSave={Boolean(draft.text.trim()) && value !== null}
          onClose={close}
          onSave={save}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم الحذف.'); close() } : undefined}
        >
          <Field label="الاسم"><TextInput data-autofocus placeholder="عميل، أو سبب، أو منتج" maxLength={80} value={draft.text} onChange={(event) => patch({ text: event.target.value })} /></Field>
          <Field label="الرقم" hint="مبلغ، أو عدد مرات، أو ساعات. استخدم المقياس نفسه للكل"><TextInput inputMode="decimal" placeholder="0" value={draft.value} onChange={(event) => patch({ value: event.target.value })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return (
    <ToolSetting label="نسبة النتيجة" hint="المعتاد 80%">
      <Stepper label="نسبة النتيجة" min={50} max={95} step={5} format={(value) => `${value}%`} value={data.share} onChange={(share) => update({ share })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const rows = analyze(data.items, data.share)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'المجموع', value: formatNumber(rows.reduce((sum, row) => sum + row.value, 0)) }, { label: 'الأهم', value: rows.filter((row) => row.vital).length }, { label: 'البقية', value: rows.filter((row) => !row.vital).length }]} />
      <Section title="ركّز على"><p className="muted">{rows.filter((row) => row.vital).map((row) => row.text).join('، ') || 'لا شيء هنا بعد.'}</p></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const [top] = analyze(data.items, data.share)
  return top ? <div className="home-line"><span>{top.text}</span><strong>{top.percent}%</strong></div> : <p className="muted">أضف أرقامك لتعرف الأهم.</p>
}

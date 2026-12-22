import { CheckIcon } from '../../components/Icons.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Empty, Field, FormSheet, Ranks, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'

// used: الأيام التي طُبقت فيها الخطة
export const DATA = { key: 'tool:ifthen', defaults: { items: [], sort: 'new' } }

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('ifthen')
  const { today } = useDates()
  const create = () => open({ id: null, goal: '', when: '', act: '' })
  useToolAdd(create)
  if (!ready) return null
  const list = [...data.items].sort((a, b) => (data.sort === 'used' ? b.used.length - a.used.length : 0) || b.createdAt - a.createdAt)

  function save() {
    const item = { goal: draft.goal.trim(), when: draft.when.trim(), act: draft.act.trim() }
    update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId(), createdAt: Date.now(), used: [] }] }))
    close()
  }

  return (
    <div className="tool-body stack">
      {list.length === 0 && <Empty title="جهّز ردك قبل العائق" text="اربط الموقف بتصرف واحد واضح: إذا حدث كذا، فسأفعل كذا." action="خطة جديدة" onAction={create} />}
      <div className="note-grid">
        {list.map((item) => {
          const usedToday = item.used.includes(today)
          return (
            <article className="card if-card" key={item.id}>
              <button type="button" className="item-main" onClick={() => open({ id: item.id, goal: item.goal, when: item.when, act: item.act })}>
                <span><b>إذا</b> {item.when}</span>
                <span><b>فسوف</b> {item.act}</span>
                {item.goal && <span className="muted">من أجل: {item.goal}</span>}
              </button>
              <div className="row">
                <Button kind={usedToday ? 'primary' : 'ghost'} aria-pressed={usedToday} onClick={() => update((state) => ({ items: patchItem(state.items, item.id, { used: usedToday ? item.used.filter((day) => day !== today) : [...item.used, today] }) }))}>{usedToday && <CheckIcon size={18} />}طبقتها اليوم</Button>
                {item.used.length > 0 && <span className="muted">{countOf(item.used.length, WORDS.time)}</span>}
              </div>
            </article>
          )
        })}
      </div>
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الخطة' : 'خطة جديدة'}
          draft={draft}
          canSave={Boolean(draft.when.trim() && draft.act.trim())}
          onClose={close}
          onSave={save}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الخطة.'); close() } : undefined}
        >
          <Field label="ماذا تريد أن تحقق؟"><TextInput data-autofocus placeholder="إنهاء العرض قبل الظهر" maxLength={120} value={draft.goal} onChange={(event) => patch({ goal: event.target.value })} /></Field>
          <Field label="إذا حدث…" hint="العائق الأقرب، أو وقت ومكان محددان"><TextArea minRows={1} placeholder="وصلتني رسالة وأنا أعمل" value={draft.when} onChange={(event) => patch({ when: event.target.value })} /></Field>
          <Field label="فسوف…" hint="تصرف واحد تقدر عليه"><TextArea minRows={1} placeholder="أكمل حتى نهاية الجلسة ثم أرد" value={draft.act} onChange={(event) => patch({ act: event.target.value })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="الترتيب"><ToolChoice label="الترتيب" options={[{ value: 'new', label: 'الأحدث' }, { value: 'used', label: 'الأكثر تطبيقاً' }]} value={data.sort} onChange={(sort) => update({ sort })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'الخطط', value: items.length }, { label: 'مرات التطبيق', value: items.reduce((sum, item) => sum + item.used.length, 0) }]} />
      <Section title="الأكثر تطبيقاً"><div className="card">{items.length ? <Ranks label="مرات تطبيق كل خطة" data={[...items].sort((a, b) => b.used.length - a.used.length).slice(0, 6).map((item) => ({ key: item.id, label: item.when, value: item.used.length }))} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  // خطة مختلفة كل يوم
  const item = data.items[Number(today.slice(8)) % Math.max(1, data.items.length)]
  return item ? <p><strong>إذا</strong> {item.when} <strong>فسوف</strong> {item.act}</p> : <p className="muted">لم تكتب خطة بعد.</p>
}

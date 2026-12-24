import { num } from '../../core/numerals.js'
import { useState } from 'react'
import { DeleteIcon } from '../../components/Icons.jsx'
import { focusQuickAdd, QuickAdd } from '../../components/TaskParts.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, FormSheet, IconAction, Ranks, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { addDays, toDay, useDates } from '../../core/dates.js'
import { useEnabledTools } from '../../core/enabledToolsContext.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, removeWithUndo, toolStore, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { DATA as NOTES } from '../notes/logic.js'
import { DATA as TASKS, emptyTask, saveTask } from '../tasks/logic.js'
import { DATA as WAITING, saveWaiting } from '../waiting/logic.js'

// sorted: كم مرة اختار المستخدم كل قرار
export const DATA = { key: 'tool:inbox', defaults: { items: [], sorted: {}, hints: true } }

const DECISIONS = { done: 'أنجزتها فوراً', today: 'لليوم', later: 'بموعد', waiting: 'كلّفت بها', someday: 'لاحقاً بلا موعد', note: 'ملاحظات', trash: 'حذفتها' }

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('inbox')
  const { isEnabled } = useEnabledTools()
  const { today, relativeDay } = useDates()
  const [sorting, setSorting] = useState(false)
  useToolAdd(() => { setSorting(false); setTimeout(() => focusQuickAdd('inbox')) })
  if (!ready) return null

  const [item] = data.items

  // ينقل العنصر إلى أداته، و«تراجع» يعيده إلى الصندوق ويحذف ما أُنشئ
  function decide(kind, { store, list, created, tool } = {}) {
    if (store) store.update((state) => ({ [list]: [...state[list], created] }))
    update((state) => ({ items: state.items.filter((other) => other.id !== item.id), sorted: { ...state.sorted, [kind]: (state.sorted[kind] ?? 0) + 1 } }))
    showToast(tool && !isEnabled(tool.id) ? `حُفظت. أضف أداة «${tool.name}» من المتجر لتراها.` : tool ? `انتقلت إلى «${tool.name}».` : 'تم.', () => {
      if (store) store.update((state) => ({ [list]: state[list].filter((other) => other.id !== created.id) }))
      update((state) => ({ items: [item, ...state.items], sorted: { ...state.sorted, [kind]: state.sorted[kind] - 1 } }))
    })
  }

  const toTasks = (kind, day, doneAt = null) =>
    decide(kind, { store: toolStore(TASKS.key, TASKS.defaults), list: 'items', created: { ...saveTask([], { ...emptyTask(), text: item.text, day }, today)[0], doneAt }, tool: { id: 'tasks', name: 'المهام' } })

  function toNotes() {
    const now = Date.now()
    decide('note', { store: toolStore(NOTES.key, NOTES.defaults), list: 'notes', created: { id: newId(), text: item.text, category: null, pinned: false, createdAt: now, updatedAt: now }, tool: { id: 'notes', name: 'الملاحظات' } })
  }

  function saveDraft() {
    if (draft.kind === 'later') toTasks('later', draft.day)
    else decide('waiting', { store: toolStore(WAITING.key, WAITING.defaults), list: 'items', created: saveWaiting([], { id: null, what: item.text, who: draft.who, day: draft.day }, today)[0], tool: { id: 'waiting', name: 'بانتظار الرد' } })
    close()
  }

  if (sorting && item) {
    const hint = (text) => data.hints && <span>{text}</span>
    return (
      <div className="tool-body stack">
        <div className="hero-card is-accent">
          <span className="chip">باقي {num(data.items.length)}</span>
          <h2 className="hero-title">{item.text}</h2>
          <p>ماذا ستفعل بها؟</p>
        </div>
        <div className="choices">
          <button type="button" className="choice pressable" onClick={() => toTasks('done', today, Date.now())}><strong>أنجزتها الآن</strong>{hint('إن كانت لا تأخذ أكثر من دقيقتين')}</button>
          <button type="button" className="choice pressable" onClick={() => toTasks('today', today)}><strong>لليوم</strong>{hint('تنتقل إلى مهام اليوم')}</button>
          <button type="button" className="choice pressable" onClick={() => open({ kind: 'later', day: addDays(today, 1), who: '' })}><strong>لها موعد</strong>{hint('تختار اليوم')}</button>
          <button type="button" className="choice pressable" onClick={() => open({ kind: 'waiting', day: addDays(today, 3), who: '' })}><strong>كلّفت بها غيري</strong>{hint('وتتابعها لاحقاً')}</button>
          <button type="button" className="choice pressable" onClick={() => toTasks('someday', null)}><strong>لاحقاً بلا موعد</strong>{hint('تنتقل إلى المهام')}</button>
          <button type="button" className="choice pressable" onClick={toNotes}><strong>معلومة أحتفظ بها</strong>{hint('تنتقل إلى الملاحظات')}</button>
          <button type="button" className="choice pressable" onClick={() => decide('trash')}><strong>لا أحتاجها</strong>{hint('تُحذف')}</button>
        </div>
        <Button kind="ghost" onClick={() => setSorting(false)}>أكمل لاحقاً</Button>
        {draft && (
          <FormSheet title={draft.kind === 'later' ? 'متى؟' : 'من كلّفت؟'} draft={draft} canSave={Boolean(draft.day) && (draft.kind === 'later' || Boolean(draft.who.trim()))} onClose={close} onSave={saveDraft}>
            {draft.kind === 'waiting' && <Field label="الاسم"><TextInput data-autofocus maxLength={60} value={draft.who} onChange={(event) => patch({ who: event.target.value })} /></Field>}
            <DayPicker label={draft.kind === 'later' ? 'الموعد' : 'تابعه يوم'} value={draft.day} onChange={(day) => patch({ day })} />
          </FormSheet>
        )}
      </div>
    )
  }

  return (
    <div className="tool-body stack">
      <QuickAdd docked id="inbox" label="اكتب ما في بالك" button="ضعه" onAdd={(text) => update((state) => ({ items: [...state.items, { id: newId(), text, at: Date.now() }] }))} />
      {data.items.length === 0 ? (
        <Empty title="أفرغ رأسك هنا" text="اكتب كل ما يشغلك دون ترتيب، ثم افرزه واحداً واحداً." />
      ) : (
        <>
          <Button onClick={() => setSorting(true)}>ابدأ الفرز</Button>
          <ul className="list">
            {data.items.map((entry) => (
              <li className="item" key={entry.id}>
                <span className="item-main"><span className="item-title">{entry.text}</span><span className="item-meta">{relativeDay(toDay(new Date(entry.at)))}</span></span>
                <IconAction label={`حذف ${entry.text}`} onClick={() => removeWithUndo(update, 'items', entry.id, 'تم الحذف.')}><DeleteIcon size={20} /></IconAction>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="شرح الخيارات عند الفرز"><Toggle label="شرح الخيارات عند الفرز" checked={data.hints} onChange={(hints) => update({ hints })} /></ToolSetting>
}

export function Stats() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const rows = Object.entries(DECISIONS).map(([key, label]) => ({ key, label, value: data.sorted[key] ?? 0 }))
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'في الصندوق', value: data.items.length }, { label: 'فرزتها', value: rows.reduce((sum, row) => sum + row.value, 0) }]} />
      <Section title="إلى أين ذهبت؟"><div className="card"><Ranks label="نتيجة الفرز" data={rows} /></div></Section>
    </div>
  )
}

export function Home() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  return (
    <div className="stack-s">
      <QuickAdd id="inbox" label="اكتب ما في بالك" button="ضعه" onAdd={(text) => update((state) => ({ items: [...state.items, { id: newId(), text, at: Date.now() }] }))} />
      {data.items.length > 0 && <p className="muted">في الصندوق {countOf(data.items.length, WORDS.thing)}.</p>}
    </div>
  )
}

export function useHeadline() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  return items.length ? { big: countOf(items.length, WORDS.thing), note: 'بانتظار الفرز' } : null
}

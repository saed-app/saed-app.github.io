import { useState } from 'react'
import { showToast } from '../../components/Toast.jsx'
import { TaskTray } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, DayPicker, Empty, Field, FormSheet, NamesEditor, Ranks, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { addDays, addMonths, atTime, formatMonth, monthKey, toDay, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { DATA as TASKS } from '../tasks/logic.js'

export const DATA = { key: 'tool:wins', defaults: { items: [], types: ['مشروع', 'عميل', 'تطوير', 'فريق'], skipped: [] } }

const PERIODS = [{ value: 3, label: '3 أشهر' }, { value: 6, label: '6 أشهر' }, { value: 12, label: 'سنة' }, { value: null, label: 'الكل' }]

export function byMonth(items) {
  const months = new Map()
  for (const item of [...items].sort((a, b) => b.day.localeCompare(a.day))) months.set(monthKey(item.day), [...(months.get(monthKey(item.day)) ?? []), item])
  return [...months]
}

export const report = (items) =>
  byMonth(items).map(([month, list]) => `${formatMonth(`${month}-01`)}\n${list.map((item) => `- ${item.text}${item.impact ? `: ${item.impact}` : ''}`).join('\n')}`).join('\n\n')

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const [tasks] = useToolData(TASKS.key, TASKS.defaults)
  const { draft, open, patch, close } = useDraft('wins')
  const { today, relativeDay } = useDates()
  const [period, setPeriod] = useState(12)
  const create = (fields) => open({ id: null, text: '', impact: '', type: null, day: today, taskId: null, ...fields })
  useToolAdd(() => create())
  if (!ready) return null

  const shown = period ? data.items.filter((item) => item.day > addMonths(today, -period)) : data.items
  const recent = tasks.items
    .filter((task) => task.doneAt >= atTime(addDays(today, -7)) && !task.fixed && !data.skipped.includes(task.id) && !data.items.some((item) => item.taskId === task.id))
    .map((task) => ({ id: task.id, text: task.text, doneAt: task.doneAt }))

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="ماذا أنجزت؟" text="سجّل إنجازك وأثره في وقته، فتجده جاهزاً يوم تقييمك أو عند طلب ترقية." />
      ) : (
        <>
          <ToolChoice label="المدة" options={PERIODS} value={period} onChange={setPeriod} />
          {byMonth(shown).map(([month, list]) => (
            <Section key={month} title={formatMonth(`${month}-01`)} count={list.length}>
              <ul className="list">
                {list.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="item is-stacked" onClick={() => open(item)}>
                      <span className="item-title"><strong>{item.text}</strong></span>
                      {item.impact && <span>{item.impact}</span>}
                      <span className="item-meta">{[relativeDay(item.day), item.type].filter(Boolean).join('، ')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          ))}
          {shown.length > 0 && <Button kind="ghost" onClick={() => navigator.clipboard?.writeText(report(shown)).then(() => showToast('تم نسخ التقرير.'), () => showToast('تعذر النسخ.'))}>انسخ تقريراً بإنجازاتك</Button>}
        </>
      )}
      <TaskTray title="أنجزتها هذا الأسبوع" tasks={recent} onPick={(task) => create({ text: task.text, taskId: task.id, day: toDay(new Date(task.doneAt)) })} />
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الإنجاز' : 'إنجاز جديد'}
          draft={draft}
          canSave={Boolean(draft.text.trim())}
          onClose={close}
          onSave={() => {
            const item = { ...draft, text: draft.text.trim(), impact: draft.impact.trim() }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId() }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الإنجاز.'); close() } : undefined}
        >
          <Field label="ماذا أنجزت؟"><TextInput data-autofocus={draft.taskId ? undefined : true} maxLength={160} value={draft.text} onChange={(event) => patch({ text: event.target.value })} /></Field>
          <Field label="ما أثره؟" hint="الرقم أقوى من الوصف، مثل: وفّر 6 ساعات في الأسبوع"><TextArea value={draft.impact} onChange={(event) => patch({ impact: event.target.value })} /></Field>
          <Field label="النوع" group><ToolChoice label="النوع" options={[{ value: null, label: 'بلا نوع' }, ...data.types.map((name) => ({ value: name, label: name }))]} value={draft.type} onChange={(type) => patch({ type })} /></Field>
          <DayPicker past label="متى؟" value={draft.day} onChange={(day) => patch({ day })} />
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="أنواع الإنجازات" wide><NamesEditor label="نوع جديد" placeholder="نوع جديد" names={data.types} onChange={(types) => update({ types })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const types = [...new Set(items.map((item) => item.type ?? 'بلا نوع'))].map((type) => ({ key: type, label: type, value: items.filter((item) => (item.type ?? 'بلا نوع') === type).length })).sort((a, b) => b.value - a.value)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'هذا الشهر', value: items.filter((item) => monthKey(item.day) === monthKey(today)).length }, { label: 'هذه السنة', value: items.filter((item) => item.day.slice(0, 4) === today.slice(0, 4)).length }, { label: 'ومعها أثر مكتوب', value: items.filter((item) => item.impact).length }]} />
      <Section title="حسب النوع"><div className="card">{types.length ? <Ranks label="الإنجازات حسب النوع" data={types} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const month = data.items.filter((item) => monthKey(item.day) === monthKey(today)).length
  return <p className="muted">{month ? `لك هذا الشهر ${countOf(month, WORDS.win)}.` : 'لم تسجل إنجازاً هذا الشهر بعد.'}</p>
}

export function useHeadline() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const count = items.filter((item) => monthKey(item.day) === monthKey(today)).length
  return count ? { big: countOf(count, WORDS.win), note: 'هذا الشهر' } : null
}

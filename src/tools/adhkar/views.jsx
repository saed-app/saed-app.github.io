import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckIcon, EditIcon } from '../../components/Icons.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Empty, Field, FormSheet, IconAction, Progress, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { atTime, lastDays, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { parseNumber } from '../../core/words.js'
import { countOne, countsOn, DATA, isSectionDone, restart, saveDhikr, sectionsOf } from './logic.js'

const useAdhkar = () => useToolData(DATA.key, DATA.defaults)
const suggested = (data, today) => (Date.now() >= atTime(today, data.eveningTime) ? 'evening' : 'morning')

export function Page() {
  const [data, update, ready] = useAdhkar()
  const { today } = useDates()
  const { draft, open, patch, close } = useDraft('adhkar')
  const [chosen, setChosen] = useState(null)
  const create = () => {
    setChosen('custom')
    open({ id: null, text: '', count: '33' })
  }
  useToolAdd(create)
  if (!ready) return null

  const sections = sectionsOf(data.custom)
  const section = sections.find((item) => item.id === (chosen ?? suggested(data, today)))
  const counts = countsOn(data, today, section.id)
  const complete = section.items.filter((item) => (counts[item.id] ?? 0) >= item.count).length
  const started = Object.keys(counts).length > 0
  const amount = draft && parseNumber(draft.count)

  return (
    <div className="tool-body stack">
      <ToolChoice label="الأذكار" options={sections.map(({ id, label }) => ({ value: id, label }))} value={section.id} onChange={setChosen} />
      {section.items.length === 0 ? (
        <Empty title="أضف ذكراً تداوم عليه" text="اكتب نصه وعدده، ثم اضغط عليه لتعدّ." action="ذكر جديد" onAction={create} />
      ) : (
        <>
          <div className="stack-s">
            <Progress label="ما أتممته" value={complete} max={section.items.length} />
            <div className="home-line">
              <span className="muted">{isSectionDone(section.items, counts) ? 'أتممتها، تقبّل الله منك.' : 'اضغط على الذكر كلما قلته.'}</span>
              {started && <button type="button" className="text-button pressable" onClick={() => update((state) => restart(state, section.id, today))}>من البداية</button>}
            </div>
          </div>
          <ul className="stack-s">
            {section.items.map((item) => {
              const count = counts[item.id] ?? 0
              const done = count >= item.count
              return (
                <li key={item.id} className="dhikr-row">
                  <button type="button" className={`card dhikr pressable${done ? ' is-done' : ''}`} onClick={() => update((state) => countOne(state, section, item, today))}>
                    <span className="dhikr-text">{item.text}</span>
                    <span className="dhikr-foot">
                      <span className="muted">{item.source}</span>
                      <span className="dhikr-count">{done ? <span role="img" aria-label="تم"><CheckIcon size={24} /></span> : `${count} من ${item.count}`}</span>
                    </span>
                  </button>
                  {section.id === 'custom' && <IconAction label="تعديل الذكر" onClick={() => open({ id: item.id, text: item.text, count: String(item.count) })}><EditIcon size={20} /></IconAction>}
                </li>
              )
            })}
          </ul>
        </>
      )}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الذكر' : 'ذكر جديد'}
          draft={draft}
          canSave={Boolean(draft.text.trim()) && Number.isInteger(amount) && amount > 0}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'custom', draft.id, 'تم حذف الذكر.'); close() } : undefined}
          onSave={() => { update((state) => ({ custom: saveDhikr(state.custom, draft, amount) })); close() }}
        >
          <Field label="نص الذكر"><TextArea data-autofocus maxLength={1000} value={draft.text} onChange={(event) => patch({ text: event.target.value })} /></Field>
          <Field label="كم مرة؟"><TextInput inputMode="numeric" maxLength={4} value={draft.count} onChange={(event) => patch({ count: event.target.value })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useAdhkar()
  return (
    <>
      <ToolSetting label="ذكّرني بالأذكار" hint="وساعد مفتوح">
        <Toggle label="ذكّرني بالأذكار" checked={data.remind} onChange={(remind) => update({ remind, setAt: Date.now() })} />
      </ToolSetting>
      <ToolSetting label="وقت الصباح">
        <input type="time" className="field" aria-label="وقت الصباح" value={data.morningTime} onChange={(event) => event.target.value && update({ morningTime: event.target.value })} />
      </ToolSetting>
      <ToolSetting label="وقت المساء">
        <input type="time" className="field" aria-label="وقت المساء" value={data.eveningTime} onChange={(event) => event.target.value && update({ eveningTime: event.target.value })} />
      </ToolSetting>
      <p className="tool-settings-note is-wide">
        الأذكار من «حصن المسلم» وصحيح مسلم، ونص الآيات من مشروع{' '}
        <a href="https://tanzil.net" target="_blank" rel="noreferrer">تنزيل</a>.
      </p>
    </>
  )
}

export function Stats() {
  const [data] = useAdhkar()
  const { today } = useDates()
  const month = lastDays(today, 30)
  const count = (days, id) => days.filter((day) => data.done[day]?.[id]).length
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'أذكار الصباح', value: count(month, 'morning'), hint: 'يوماً من آخر 30' },
          { label: 'أذكار المساء', value: count(month, 'evening'), hint: 'يوماً من آخر 30' },
          { label: 'بعد الصلاة اليوم', value: data.done[today]?.prayer ?? 0, hint: 'مرة' },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card">
          <Bars label="ما أتممته حسب اليوم" data={lastDays(today, 7).map((day) => ({ key: day, value: Object.values(data.done[day] ?? {}).reduce((sum, times) => sum + times, 0), label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </div>
      </Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useAdhkar()
  const { today } = useDates()
  const navigate = useNavigate()
  if (!ready) return null
  const id = suggested(data, today)
  const section = sectionsOf(data.custom).find((item) => item.id === id)
  const done = Boolean(data.done[today]?.[id])
  return (
    <div className="home-line">
      <span>{done ? `أتممت أذكار ${section.label}` : `أذكار ${section.label}`}</span>
      {!done && <Button kind="ghost" onClick={() => navigate('/tool/adhkar')}>اقرأها</Button>}
    </div>
  )
}

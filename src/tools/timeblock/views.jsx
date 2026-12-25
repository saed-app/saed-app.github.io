import { useState } from 'react'
import FillTemplate from '../../components/FillTemplate.jsx'
import { BackIcon, ChevronStartIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Field, FormSheet, IconAction, Ranks, Section, Stats as StatTiles, Stepper, TextInput } from '../../components/ui.jsx'
import { addDays, atTime, formatTime, useDates, weekOf } from '../../core/dates.js'
import { isPhoneApp } from '../../core/phone.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useInterval, useToolData } from '../../core/toolData.js'
import { countAfter, countOf, formatNumber, WORDS } from '../../core/words.js'
import { clash, DATA, freeSlot, hoursShown, KINDS, minutesByKind, onDay, saveBlock, toMinutes, toTime } from './logic.js'

const hours = (minutes) => formatNumber(minutes / 60)

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('timeblock')
  const { today, relativeDay, formatDay } = useDates()
  const [day, setDay] = useState(today)
  const [now, setNow] = useState(() => Date.now())
  useInterval(() => setNow(Date.now()), 30000)

  const minuteNow = (now - atTime(today)) / 60000
  const create = (slot) => open({ id: null, day, title: '', kind: 'deep', ...(slot ?? freeSlot(data.items, day, data, day === today ? minuteNow : 0)) })
  useToolAdd(() => create())
  if (!ready) return null

  const blocks = onDay(data.items, day)
  const shown = hoursShown(blocks, data)
  const first = shown[0] * 60
  const place = (minute) => `calc(${(minute - first) / 60} * var(--hour))`
  const wrongTime = draft && draft.to <= draft.from
  const other = draft && !wrongTime && clash(data.items, draft)

  // كل مهمة في أول ساعة فارغة، وما لا يتسع له اليوم لا يدخل
  function fill(rows) {
    const before = data.items
    const items = rows.reduce((list, { task, spot }) => {
      const block = { id: null, day, title: task.text.slice(0, 80), kind: spot, ...freeSlot(list, day, data, day === today ? minuteNow : 0) }
      return clash(list, block) ? list : saveBlock(list, block)
    }, before)
    const count = items.length - before.length
    update({ items })
    showToast(count === rows.length ? 'تمت إضافة المهام.' : `اتسع اليوم لـ ${countAfter(count, WORDS.block)} فقط.`, () => update({ items: before }))
  }

  return (
    <div className="tool-body stack">
      <div className="month-nav">
        <IconAction label="اليوم السابق" onClick={() => setDay(addDays(day, -1))}><BackIcon size={22} /></IconAction>
        <h2>{relativeDay(day)}{relativeDay(day) !== formatDay(day) && <span className="nav-hint">{formatDay(day)}</span>}</h2>
        <IconAction label="اليوم التالي" onClick={() => setDay(addDays(day, 1))}><ChevronStartIcon size={22} /></IconAction>
      </div>
      {blocks.length === 0 && <p className="muted">اضغط على أي ساعة، وأعطِ كل جزء من يومك عملاً واحداً.</p>}
      <FillTemplate toolId="timeblock" copies max={4} until={day} spots={KINDS.map((kind) => ({ ...kind, rank: 0, auto: kind.value === 'deep' }))} onFill={fill} />
      <div className="day-grid" style={{ height: `calc(${shown.length} * var(--hour))` }}>
        {shown.map((hour) => (
          <button
            type="button"
            key={hour}
            className="day-hour"
            aria-label={`أضف فترة ${formatTime(toTime(hour * 60))}`}
            onClick={() => create({ from: toTime(hour * 60), to: toTime(Math.min(hour * 60 + 60, 1439)) })}
          >
            <span>{formatTime(toTime(hour * 60))}</span>
          </button>
        ))}
        {blocks.map((block) => {
          const length = toMinutes(block.to) - toMinutes(block.from)
          return (
            <button
              type="button"
              key={block.id}
              className={`day-block${length < 45 ? ' is-short' : ''}`}
              data-tone={KINDS.find((kind) => kind.value === block.kind)?.tone}
              style={{ top: place(toMinutes(block.from)), height: `calc(${length / 60} * var(--hour))` }}
              onClick={() => open(block)}
            >
              <strong>{block.title}</strong>
              <span>{formatTime(block.from)} – {formatTime(block.to)}</span>
            </button>
          )
        })}
        {day === today && minuteNow > first && minuteNow < first + shown.length * 60 && <span className="day-now" aria-hidden="true" style={{ top: place(minuteNow) }} />}
      </div>

      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الفترة' : 'فترة جديدة'}
          draft={draft}
          canSave={Boolean(draft.title.trim()) && !wrongTime && !other}
          onClose={close}
          onSave={() => { update((state) => ({ items: saveBlock(state.items, draft) })); close() }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الفترة.'); close() } : undefined}
        >
          <Field label="ماذا ستعمل فيها؟"><TextInput data-autofocus placeholder="كتابة العرض" maxLength={80} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <Field label="الوقت" group hint={wrongTime ? 'وقت النهاية قبل البداية.' : other ? `تتعارض مع «${other.title}».` : undefined}>
            <div className="time-range">
              <input type="time" className="field" aria-label="من" value={draft.from} onChange={(event) => event.target.value && patch({ from: event.target.value })} />
              <span>إلى</span>
              <input type="time" className="field" aria-label="إلى" value={draft.to} onChange={(event) => event.target.value && patch({ to: event.target.value })} />
            </div>
          </Field>
          <Field label="النوع" group><ToolChoice label="النوع" options={KINDS} value={draft.kind} onChange={(kind) => patch({ kind })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  const label = (hour) => (hour === 24 ? 'منتصف الليل' : formatTime(toTime(hour * 60)))
  return (
    <>
      <ToolSetting label="بداية يومك"><Stepper label="بداية يومك" min={0} max={data.end - 1} format={label} value={data.start} onChange={(start) => update({ start })} /></ToolSetting>
      <ToolSetting label="نهاية يومك"><Stepper label="نهاية يومك" min={data.start + 1} max={24} format={label} value={data.end} onChange={(end) => update({ end })} /></ToolSetting>
      <ToolSetting label="نبّهني مع بداية كل فترة" hint={isPhoneApp() ? undefined : 'وساعد مفتوح'}><Toggle label="نبّهني مع بداية كل فترة" checked={data.remind} onChange={(remind) => update({ remind })} /></ToolSetting>
    </>
  )
}

export function Stats() {
  const [data] = useToolData(DATA.key, DATA.defaults)
  const { today, weekStart } = useDates()
  const week = weekOf(today, weekStart)
  const kinds = minutesByKind(data.items.filter((item) => week.includes(item.day)))
  const work = kinds.filter((kind) => kind.key !== 'rest').reduce((sum, kind) => sum + kind.value, 0)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'ساعات العمل المخططة', value: hours(work), hint: 'هذا الأسبوع' }, { label: 'منها عمل عميق', value: hours(kinds[0].value) }]} />
      <Section title="هذا الأسبوع بالساعات"><div className="card"><Ranks label="الساعات حسب النوع" format={hours} data={kinds} /></div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  if (!ready) return null
  const time = toTime(Math.floor((Date.now() - atTime(today)) / 60000))
  const left = onDay(data.items, today).filter((block) => block.to > time)
  if (!left.length) return <p className="muted">لا فترات باقية اليوم.</p>
  return (
    <>
      <div className="home-line"><span>{left[0].title}</span><span className="muted">{formatTime(left[0].from)}</span></div>
      {left.length > 1 && <p className="muted">وبعدها {countOf(left.length - 1, WORDS.block)}</p>}
    </>
  )
}

// الفترة الحالية أو التالية اليوم
export function useHeadline() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const time = toTime(Math.floor((Date.now() - atTime(today)) / 60000))
  const next = onDay(items, today).find((block) => block.to > time)
  return next ? { big: formatTime(next.from), note: next.title } : null
}

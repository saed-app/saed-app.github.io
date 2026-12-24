import { num } from '../../core/numerals.js'
import { CheckIcon, CloseIcon } from '../../components/Icons.jsx'
import { QuickAdd, RecordBar, RecordCard } from '../../components/TaskParts.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Empty, Field, IconAction, Progress, Section, Stats as StatTiles, TextArea, TextInput } from '../../components/ui.jsx'
import { toDay, useDates } from '../../core/dates.js'
import { useRecords } from '../../core/records.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, useToolData } from '../../core/toolData.js'

// قرار: { title, options: [{ id, text }], criteria: [{ id, text, weight }], scores: { 'option:criterion': 1-5 }, chosen, reason, decidedAt }
export const DATA = { key: 'tool:decision', defaults: { items: [], openId: null, scale: 5 } }

const WEIGHTS = [{ value: 1, label: 'قليل' }, { value: 2, label: 'متوسط' }, { value: 3, label: 'كبير' }]

// نتيجة كل خيار من 100 حسب وزن كل معيار. complete إذا قُيّم في كل المعايير
export function rank({ options, criteria, scores }, scale) {
  const max = criteria.reduce((sum, item) => sum + item.weight, 0) * scale
  return options
    .map((option) => {
      const given = criteria.map((item) => scores[`${option.id}:${item.id}`])
      const total = criteria.reduce((sum, item, index) => sum + (Math.min(scale, given[index] ?? 0)) * item.weight, 0)
      return { ...option, percent: max ? Math.round((total / max) * 100) : 0, complete: criteria.length > 0 && given.every(Boolean) }
    })
    .sort((a, b) => b.percent - a.percent)
}

const isWritten = (item) => Boolean(item.title.trim() || item.options.length || item.criteria.length)

export function Page() {
  const records = useRecords(DATA, isWritten)
  const { relativeDay } = useDates()
  const { data, current, change } = records
  const create = () => records.create({ options: [], criteria: [], scores: {}, chosen: null, reason: '', decidedAt: null })
  useToolAdd(create)
  if (!records.ready) return null

  if (current) {
    const rows = rank(current, data.scale)
    const complete = rows.length > 1 && rows.every((row) => row.complete)
    const tie = complete && rows[0].percent === rows[1].percent
    const drop = (list, id) => change((item) => ({ [list]: item[list].filter((row) => row.id !== id), ...(item.chosen === id ? { chosen: null, decidedAt: null } : {}) }))
    const levels = Array.from({ length: data.scale }, (_, index) => ({ value: index + 1, label: String(index + 1) }))
    return (
      <div className="tool-body stack">
        <RecordBar back="كل القرارات" onBack={records.close} onDelete={() => records.remove('تم حذف القرار.')} />
        <TextInput className="title-field" aria-label="القرار" placeholder="مثل: أي عرض نقبل؟" maxLength={100} value={current.title} onChange={(event) => change({ title: event.target.value })} />
        <Section title="الخيارات" count={current.options.length}>
          <div className="stack-s">
            <div className="wrap">{current.options.map((row) => <span className="chip" key={row.id}>{row.text}<button type="button" aria-label={`حذف ${row.text}`} onClick={() => drop('options', row.id)}><CloseIcon size={14} /></button></span>)}</div>
            <QuickAdd id="decision-option" label="خيار" onAdd={(text) => change((item) => ({ options: [...item.options, { id: newId(), text }] }))} />
          </div>
        </Section>
        <Section title="ما الذي يهمك؟" count={current.criteria.length}>
          <div className="stack-s">
            {current.criteria.length > 0 && (
              <ul className="list">
                {current.criteria.map((row) => (
                  <li className="item is-stacked" key={row.id}>
                    <span className="row"><strong className="grow">{row.text}</strong><IconAction label={`حذف ${row.text}`} onClick={() => drop('criteria', row.id)}><CloseIcon size={18} /></IconAction></span>
                    <ToolChoice label={`أهمية ${row.text}`} options={WEIGHTS} value={row.weight} onChange={(weight) => change((item) => ({ criteria: item.criteria.map((other) => (other.id === row.id ? { ...other, weight } : other)) }))} />
                  </li>
                ))}
              </ul>
            )}
            <QuickAdd id="decision-criterion" label="السعر، أو الجودة، أو السرعة" onAdd={(text) => change((item) => ({ criteria: [...item.criteria, { id: newId(), text, weight: 2 }] }))} />
          </div>
        </Section>
        {current.options.length > 1 && current.criteria.length > 0 && (
          <Section title="قيّم كل خيار">
            <div className="stack-s">
              <p className="muted">{num(1)} ضعيف، و{num(data.scale)} ممتاز.</p>
              {current.criteria.map((criterion) => (
                <div className="card stack-s" key={criterion.id}>
                  <h3>{criterion.text}</h3>
                  {current.options.map((option) => (
                    <div className="score-row" key={option.id}>
                      <span>{option.text}</span>
                      <ToolChoice label={`${option.text} في ${criterion.text}`} options={levels} value={current.scores[`${option.id}:${criterion.id}`] ?? null} onChange={(value) => change((item) => ({ scores: { ...item.scores, [`${option.id}:${criterion.id}`]: value } }))} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Section>
        )}
        {complete && (
          <Section title="النتيجة">
            <div className="stack-s">
              {tie && <p className="muted">تعادل أول خيارين. أضف معياراً يفرق بينهما.</p>}
              <ul className="list">
                {rows.map((row, index) => (
                  <li className="item is-stacked" key={row.id}>
                    <span className="row"><strong className="grow">{row.text}</strong>{index === 0 && !tie && <span className="chip is-accent">الأقرب لك</span>}<strong>{num(`${row.percent}%`)}</strong></span>
                    <Progress label={`نتيجة ${row.text}`} value={row.percent} max={100} />
                    <Button kind={current.chosen === row.id ? 'primary' : 'ghost'} aria-pressed={current.chosen === row.id} onClick={() => change({ chosen: row.id, decidedAt: Date.now() })}>{current.chosen === row.id ? <><CheckIcon size={18} />اخترته</> : 'اختره'}</Button>
                  </li>
                ))}
              </ul>
              {current.chosen && <Field label="لماذا اخترته؟" hint="تفيدك حين تراجع القرار بعد مدة"><TextArea value={current.reason} onChange={(event) => change({ reason: event.target.value })} /></Field>}
            </div>
          </Section>
        )}
      </div>
    )
  }

  return (
    <div className="tool-body stack">
      {records.items.length === 0 ? (
        <Empty title="محتار بين خيارين؟" text="اكتب الخيارات وما يهمك، وقيّم كل واحد، وستظهر لك الصورة." />
      ) : (
        <div className="note-grid">
          {records.items.map((item) => {
            const chosen = item.options.find((option) => option.id === item.chosen)
            return <RecordCard key={item.id} title={item.title || 'قرار بلا عنوان'} badge={chosen ? 'تم الاختيار' : undefined} meta={relativeDay(toDay(new Date(item.decidedAt ?? item.createdAt)))} onOpen={() => records.open(item.id)}>{chosen && <span>اخترت: {chosen.text}</span>}{item.reason && <span className="muted">{item.reason}</span>}</RecordCard>
          })}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="التقييم من"><ToolChoice label="التقييم من" options={[{ value: 3, label: '3' }, { value: 5, label: '5' }]} value={data.scale} onChange={(scale) => update({ scale })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const decided = items.filter((item) => item.chosen)
  return <StatTiles items={[{ label: 'قرارات حسمتها', value: decided.length }, { label: 'تنتظر الحسم', value: items.length - decided.length }]} />
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const open = data.items.find((item) => !item.chosen && item.title.trim())
  return open ? <div className="home-line"><span>{open.title}</span><span className="chip">لم تختر بعد</span></div> : <p className="muted">لا قرارات معلقة.</p>
}

import { num } from '../../core/numerals.js'
import { CloseIcon } from '../../components/Icons.jsx'
import { QuickAdd, RecordBar, RecordCard } from '../../components/TaskParts.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Check, Empty, IconAction, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { showToast } from '../../components/Toast.jsx'
import { useRecords } from '../../core/records.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, useToolData } from '../../core/toolData.js'
import { countOf, countAfter, WORDS } from '../../core/words.js'

// كل قائمة: { title, rows: [{ id, text, done }] }
export const DATA = { key: 'tool:lists', defaults: { items: [], openId: null, sink: true } }

const isWritten = (item) => Boolean(item.title.trim() || item.rows.length)
const nameOf = (item) => item.title.trim() || 'قائمة بلا اسم'

export function Page() {
  const records = useRecords(DATA, isWritten)
  const { data, current, change } = records
  const create = () => records.create({ rows: [] })
  useToolAdd(create)
  if (!records.ready) return null

  if (current) {
    const rows = data.sink ? [...current.rows].sort((a, b) => a.done - b.done) : current.rows
    const done = current.rows.filter((row) => row.done)
    // الكتابة بعد الحذف لا تضيع: «تراجع» يعيد ما حُذف فقط
    const drop = (removed, message) => {
      const { id } = current
      const ids = removed.map((row) => row.id)
      change((item) => ({ rows: item.rows.filter((row) => !ids.includes(row.id)) }))
      showToast(message, () => records.update((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, rows: [...item.rows, ...removed] } : item)) })))
    }
    return (
      <div className="tool-body stack">
        <RecordBar back="كل القوائم" onBack={records.close} onDelete={() => records.remove('تم حذف القائمة.')} />
        <TextInput className="title-field" aria-label="اسم القائمة" placeholder="اسم القائمة" maxLength={80} value={current.title} onChange={(event) => change({ title: event.target.value })} />
        {rows.length > 0 && (
          <ul className="list">
            {rows.map((row) => (
              <li className={`item${row.done ? ' is-done' : ''}`} key={row.id}>
                <Check checked={row.done} label={row.text} onChange={(on) => change((item) => ({ rows: patchItem(item.rows, row.id, { done: on }) }))} />
                <span className="item-title grow">{row.text}</span>
                <IconAction label={`حذف ${row.text}`} onClick={() => drop([row], 'تم الحذف.')}><CloseIcon size={18} /></IconAction>
              </li>
            ))}
          </ul>
        )}
        <QuickAdd id="lists" label="أضف إلى القائمة" onAdd={(text) => change((item) => ({ rows: [...item.rows, { id: newId(), text, done: false }] }))} />
        {done.length > 0 && (
          <div className="wrap">
            <Button kind="ghost" onClick={() => drop(done, 'تم حذف ما انتهى.')}>احذف ما انتهى</Button>
            <Button kind="ghost" onClick={() => change((item) => ({ rows: item.rows.map((row) => ({ ...row, done: false })) }))}>ابدأها من جديد</Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="tool-body stack">
      {records.items.length === 0 ? (
        <Empty title="قائمة لكل شيء" text="ما تجهزه للعرض، أو ما تشتريه للمكتب، أو من تتصل بهم." />
      ) : (
        <div className="note-grid">
          {records.items.map((item) => {
            const left = item.rows.filter((row) => !row.done)
            return (
              <RecordCard key={item.id} title={nameOf(item)} badge={item.rows.length ? <span className="ltr-num">{num(`${item.rows.length - left.length}/${item.rows.length}`)}</span> : undefined} onOpen={() => records.open(item.id)}>
                <span className="muted">{left.length ? left.slice(0, 3).map((row) => row.text).join('، ') : item.rows.length ? 'انتهت كلها.' : 'فارغة'}</span>
              </RecordCard>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="انقل ما انتهى إلى الأسفل"><Toggle label="انقل ما انتهى إلى الأسفل" checked={data.sink} onChange={(sink) => update({ sink })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const rows = items.flatMap((item) => item.rows)
  return <StatTiles items={[{ label: 'القوائم', value: items.filter(isWritten).length }, { label: 'بقي فيها', value: rows.filter((row) => !row.done).length }, { label: 'انتهى منها', value: rows.filter((row) => row.done).length }]} />
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const open = data.items.map((item) => ({ item, left: item.rows.filter((row) => !row.done).length })).filter((row) => row.left).slice(0, 3)
  if (!open.length) return <p className="muted">لا شيء باقٍ في قوائمك.</p>
  return <ul className="stack-s">{open.map(({ item, left }) => <li className="home-line" key={item.id}><span>{nameOf(item)}</span><span className="muted">بقي {countAfter(left, WORDS.thing)}</span></li>)}</ul>
}

export function useHeadline() {
  const [{ items, openId }] = useToolData(DATA.key, DATA.defaults)
  const left = items.flatMap((item) => item.rows).filter((row) => !row.done).length
  return left && !openId ? { big: countOf(left, WORDS.thing), note: 'في انتظارك' } : null
}

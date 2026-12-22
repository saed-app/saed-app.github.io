import { useRef, useState } from 'react'
import { CloseIcon, PlusIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Check, IconAction, Ranks, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { addItems, DATA, ranked, suggestions, toggleItem } from './logic.js'

const useShopping = () => useToolData(DATA.key, DATA.defaults)

function Items({ items, update, canRemove }) {
  return (
    <ul className={canRemove ? 'list' : ''}>
      {items.map((item) => (
        <li className={`item${item.done ? ' is-done' : ''}`} key={item.id}>
          <Check round={false} checked={item.done} label={`اشتريت ${item.text}`} onChange={() => update((state) => toggleItem(state, item.id))} />
          <span className="item-title grow">{item.text}</span>
          {canRemove && <IconAction label={`حذف ${item.text}`} onClick={() => removeWithUndo(update, 'items', item.id, 'تم الحذف.')}><CloseIcon size={18} /></IconAction>}
        </li>
      ))}
    </ul>
  )
}

export function Page() {
  const [data, update, ready] = useShopping()
  const [text, setText] = useState('')
  const input = useRef(null)
  useToolAdd(() => input.current?.focus())
  const add = (names) => update((state) => ({ items: addItems(state.items, names) }))

  const open = data.items.filter((item) => !item.done)
  const done = data.items.filter((item) => item.done)
  const often = data.suggest ? suggestions(data) : []

  function clear() {
    const before = data.items
    update({ items: open })
    showToast('أفرغنا ما اشتريته.', () => update({ items: before }))
  }

  return (
    <div className="tool-body stack">
      <div className="stack-s">
        <form
          className="add-line"
          onSubmit={(event) => {
            event.preventDefault()
            add(text.split(/[،,\n]/))
            setText('')
            input.current.focus()
          }}
        >
          <input ref={input} className="field" autoComplete="off" enterKeyHint="done" aria-label="غرض جديد" placeholder="حليب، خبز، بيض" maxLength={200} value={text} onChange={(event) => setText(event.target.value)} />
          <Button type="submit" disabled={!text.trim()}>أضف</Button>
        </form>
        {often.length > 0 && (
          <div className="wrap" role="group" aria-label="تشتريها كثيراً">
            {often.map((name) => <button type="button" className="tool-choice-option pressable" key={name} onClick={() => add([name])}><PlusIcon size={16} />{name}</button>)}
          </div>
        )}
      </div>
      {ready && open.length === 0 && <p className="muted">{done.length ? 'اشتريت كل شيء.' : 'قائمتك فارغة. اكتب أكثر من غرض وبينها فاصلة.'}</p>}
      {open.length > 0 && <Section title="للشراء" count={open.length}><Items items={open} update={update} canRemove /></Section>}
      {done.length > 0 && (
        <Section title="في السلة" count={done.length} action={<button type="button" className="text-button pressable" onClick={clear}>أفرغها</button>}>
          <Items items={done} update={update} canRemove />
        </Section>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useShopping()
  return (
    <ToolSetting label="اقتراح ما تشتريه كثيراً" hint="أزرار صغيرة تحت خانة الكتابة">
      <Toggle label="اقتراح ما تشتريه كثيراً" checked={data.suggest} onChange={(suggest) => update({ suggest })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useShopping()
  const list = ranked(data.bought)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'بقي للشراء', value: data.items.filter((item) => !item.done).length }, { label: 'اشتريت حتى الآن', value: list.reduce((sum, item) => sum + item.value, 0) }]} />
      {list.length > 0 && <Section title="أكثر ما تشتريه"><div className="card"><Ranks label="أكثر ما تشتريه" data={list.slice(0, 10)} /></div></Section>}
    </div>
  )
}

export function Home() {
  const [data, update, ready] = useShopping()
  if (!ready) return null
  const open = data.items.filter((item) => !item.done)
  if (open.length === 0) return <p className="muted">لا شيء للشراء.</p>
  return (
    <>
      <Items items={open.slice(0, 4)} update={update} />
      {open.length > 4 && <p className="muted">ومعها {countOf(open.length - 4, WORDS.item)}</p>}
    </>
  )
}

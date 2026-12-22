import { useState } from 'react'
import { EditIcon } from '../../components/Icons.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Empty, Field, FormSheet, IconAction, NamesEditor, Ranks, SearchField, Section, Stats as StatTiles, TextInput } from '../../components/ui.jsx'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'

// items: { id, title, url, type, opened: كم مرة فُتح }
export const DATA = { key: 'tool:links', defaults: { items: [], types: ['ملفات', 'مواقع', 'نماذج'] } }

// يكمل https إن لم تُكتب، ولا يقبل إلا روابط المواقع. ويعيد null إن لم يكن رابطاً
export function readUrl(text) {
  const value = text.trim()
  if (!value || /\s/.test(value)) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/]+:\d/.test(value) ? value : `https://${value}`)
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

export const siteOf = (url) => new URL(url).hostname.replace(/^www\./, '')

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { draft, open, patch, close } = useDraft('links')
  const [query, setQuery] = useState('')
  const create = () => open({ id: null, title: '', url: '', type: null })
  useToolAdd(create)
  if (!ready) return null
  const url = draft && readUrl(draft.url)
  const shown = data.items.filter((item) => `${item.title} ${item.url} ${item.type ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
  const types = [...new Set(shown.map((item) => item.type))].sort((a, b) => (a === null) - (b === null) || (a ?? '').localeCompare(b ?? '', 'ar'))
  const list = (items) => (
    <ul className="list">
      {items.map((item) => (
        <li className="item" key={item.id}>
          <a className="item-main" href={item.url} target="_blank" rel="noopener noreferrer" onClick={() => update((state) => ({ items: patchItem(state.items, item.id, { opened: item.opened + 1 }) }))}>
            <span className="item-title">{item.title}</span>
            <span className="item-meta"><bdi className="latin" lang="en">{siteOf(item.url)}</bdi></span>
          </a>
          <IconAction label={`تعديل ${item.title}`} onClick={() => open({ id: item.id, title: item.title, url: item.url, type: item.type })}><EditIcon size={20} /></IconAction>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="روابط تعود إليها" text="احفظ رابط الملف أو الموقع باسم تعرفه، وافتحه بضغطة." action="أضف رابطاً" onAction={create} />
      ) : (
        <>
          <SearchField label="ابحث في الروابط" value={query} onChange={setQuery} />
          {shown.length === 0 && <p className="muted">لا رابط بهذا الاسم.</p>}
          {types.map((type) => {
            const items = shown.filter((item) => item.type === type)
            return types.length === 1 && type === null ? <div key="all">{list(items)}</div> : <Section key={type ?? 'none'} title={type ?? 'بلا نوع'} count={items.length}>{list(items)}</Section>
          })}
        </>
      )}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الرابط' : 'رابط جديد'}
          draft={draft}
          canSave={Boolean(url)}
          onClose={close}
          onSave={() => {
            const item = { ...draft, url, title: draft.title.trim() || siteOf(url) }
            update((state) => ({ items: draft.id ? patchItem(state.items, draft.id, item) : [...state.items, { ...item, id: newId(), opened: 0 }] }))
            close()
          }}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الرابط.'); close() } : undefined}
        >
          <Field label="الرابط" hint={draft.url.trim() && !url ? 'هذا ليس رابطاً صحيحاً.' : undefined}><TextInput data-autofocus={draft.id ? undefined : true} type="url" dir="ltr" placeholder="example.com" maxLength={2000} value={draft.url} onChange={(event) => patch({ url: event.target.value })} /></Field>
          <Field label="اسمه"><TextInput placeholder="مثل: ملف الميزانية" maxLength={80} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <Field label="النوع" group><ToolChoice label="النوع" options={[{ value: null, label: 'بلا نوع' }, ...data.types.map((name) => ({ value: name, label: name }))]} value={draft.type} onChange={(type) => patch({ type })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="أنواع الروابط" wide><NamesEditor label="نوع جديد" placeholder="نوع جديد" names={data.types} onChange={(types) => update({ types })} /></ToolSetting>
}

export function Stats() {
  const [{ items }] = useToolData(DATA.key, DATA.defaults)
  const top = items.filter((item) => item.opened).sort((a, b) => b.opened - a.opened).slice(0, 6)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'الروابط', value: items.length }, { label: 'مرات الفتح', value: items.reduce((sum, item) => sum + item.opened, 0) }]} />
      <Section title="الأكثر فتحاً"><div className="card">{top.length ? <Ranks label="مرات فتح كل رابط" data={top.map((item) => ({ key: item.id, label: item.title, value: item.opened }))} /> : <p className="muted">لا شيء هنا بعد.</p>}</div></Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const top = [...data.items].sort((a, b) => b.opened - a.opened).slice(0, 4)
  if (!top.length) return <p className="muted">لا روابط بعد.</p>
  return <div className="tray">{top.map((item) => <a key={item.id} className="tray-item pressable" href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>)}</div>
}

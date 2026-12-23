import { useState } from 'react'
import { DeleteIcon, PinIcon } from '../../components/Icons.jsx'
import { ProjectField, ProjectName } from '../../components/ProjectField.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Empty, Field, IconAction, NamesEditor, Ranks, SearchField, Section, Sheet, Stats as StatTiles, TextArea } from '../../components/ui.jsx'
import { lastDays, shortWeekday, toDay, useDates, weekdayOf } from '../../core/dates.js'
import { useOpened } from '../../core/projects.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, patchItem, removeWithUndo, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { DATA, isWritten, noteStats, SORTS, splitNote, visibleNotes } from './logic.js'

const useNotes = () => useToolData(DATA.key, DATA.defaults)

export function Page() {
  const [data, update, ready] = useNotes()
  const { relativeDay } = useDates()
  const [openId, setOpenId] = useState(null)
  const [category, setCategory] = useState(null)
  const [query, setQuery] = useState('')

  function create() {
    const now = Date.now()
    const note = { id: newId(), text: '', category, pinned: false, createdAt: now, updatedAt: now }
    update((state) => ({ notes: [...state.notes.filter(isWritten), note] }))
    setOpenId(note.id)
  }
  useToolAdd(create)
  useOpened(setOpenId)
  if (!ready) return null

  const open = data.notes.find((note) => note.id === openId)
  const notes = visibleNotes(data.notes, { category, query, sort: data.sort })
  const isEmpty = !data.notes.some(isWritten)
  const change = (patch) => update((state) => ({ notes: patchItem(state.notes, openId, patch) }))

  function close() {
    update((state) => ({ notes: state.notes.filter(isWritten) }))
    setOpenId(null)
  }

  return (
    <div className="tool-body stack">
      {isEmpty ? (
        <Empty title="اكتبها قبل أن تنساها" text="فكرة، أو رقم، أو موعد. تُحفظ وأنت تكتب." />
      ) : (
        <>
          <div className="stack-s">
            <SearchField label="ابحث في ملاحظاتك" value={query} onChange={setQuery} />
            {data.categories.length > 0 && (
              <div className="chips-scroll">
                <ToolChoice
                  label="التصنيف"
                  options={[{ value: null, label: 'الكل' }, ...data.categories.map((name) => ({ value: name, label: name }))]}
                  value={category}
                  onChange={setCategory}
                />
              </div>
            )}
          </div>
          {notes.length === 0 && <p className="muted">لا توجد ملاحظة بهذا الوصف.</p>}
          <div className="note-grid">
            {notes.map((note) => {
              const { title, body } = splitNote(note.text)
              return (
                <button type="button" className="card note-card pressable" key={note.id} onClick={() => setOpenId(note.id)}>
                  <span className="item-title">{title}</span>
                  {body && <span className="excerpt">{body}</span>}
                  <span className="note-foot">
                    <span className="item-meta"><span>{relativeDay(toDay(new Date(note.updatedAt)))}</span><ProjectName id={note.project} /></span>
                    <span className="row">
                      {note.pinned && <span role="img" aria-label="مثبتة"><PinIcon size={18} active /></span>}
                      {note.category && <span className="chip">{note.category}</span>}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}

      {open && (
        <Sheet title="ملاحظة" onClose={close}>
          <div className="sheet-body">
            <TextArea data-autofocus className="note-text" aria-label="نص الملاحظة" placeholder="اكتب هنا…" value={open.text} onChange={(event) => change({ text: event.target.value, updatedAt: Date.now() })} />
            <Field label="التصنيف" group>
              <ToolChoice
                label="تصنيف الملاحظة"
                options={[{ value: null, label: 'بلا تصنيف' }, ...data.categories.map((name) => ({ value: name, label: name }))]}
                value={open.category}
                onChange={(value) => change({ category: value })}
              />
            </Field>
            <ProjectField value={open.project} onChange={(project) => change({ project })} />
            <div className="row">
              <Button className="grow" onClick={close}>تم</Button>
              <Button kind="ghost" aria-pressed={open.pinned} onClick={() => change({ pinned: !open.pinned })}>
                <PinIcon size={20} active={open.pinned} />
                {open.pinned ? 'إلغاء التثبيت' : 'تثبيت'}
              </Button>
              <IconAction
                label="حذف الملاحظة"
                className="is-danger"
                onClick={() => {
                  if (isWritten(open)) removeWithUndo(update, 'notes', open.id, 'تم حذف الملاحظة.')
                  setOpenId(null)
                }}
              >
                <DeleteIcon size={22} />
              </IconAction>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useNotes()
  return (
    <>
      <ToolSetting label="الترتيب" wide>
        <ToolChoice label="ترتيب الملاحظات" options={SORTS} value={data.sort} onChange={(sort) => update({ sort })} />
      </ToolSetting>
      <ToolSetting label="التصنيفات" hint="حذف التصنيف لا يحذف ملاحظاته" wide>
        <NamesEditor
          label="تصنيف جديد"
          placeholder="تصنيف جديد"
          names={data.categories}
          onChange={(categories) =>
            update((state) => ({ categories, notes: state.notes.map((note) => (note.category && !categories.includes(note.category) ? { ...note, category: null } : note)) }))
          }
        />
      </ToolSetting>
    </>
  )
}

export function Stats() {
  const [data] = useNotes()
  const { today } = useDates()
  const stats = noteStats(data.notes, data.categories, lastDays(today, 7))
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'كل الملاحظات', value: stats.total }, { label: 'كتبتها اليوم', value: stats.byDay.at(-1).value }]} />
      <Section title="آخر 7 أيام">
        <div className="card">
          <Bars label="الملاحظات حسب اليوم" data={stats.byDay.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </div>
      </Section>
      {stats.byCategory.length > 0 && (
        <Section title="حسب التصنيف">
          <div className="card"><Ranks label="الملاحظات حسب التصنيف" data={stats.byCategory} /></div>
        </Section>
      )}
    </div>
  )
}

export function Home() {
  const [data, , ready] = useNotes()
  if (!ready) return null
  const notes = visibleNotes(data.notes, { sort: 'updated' })
  if (notes.length === 0) return <p className="muted">لم تكتب ملاحظة بعد.</p>
  return (
    <div className="stack-s">
      <p className="item-title">{splitNote(notes[0].text).title}</p>
      <p className="muted">{countOf(notes.length, WORDS.note)}</p>
    </div>
  )
}

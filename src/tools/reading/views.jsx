import { useState } from 'react'
import { EditIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Empty, Field, FormSheet, IconAction, Progress, Section, Stats as StatTiles, Stepper, TextInput } from '../../components/ui.jsx'
import { lastDays, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, parseNumber, WORDS } from '../../core/words.js'
import { DATA, emptyBook, finished, later, reading, readTo, saveBook, STATUS, validTotal } from './logic.js'

const useReading = () => useToolData(DATA.key, DATA.defaults)

function BookCard({ book, update, today, onEdit }) {
  const [page, setPage] = useState('')
  const value = parseNumber(page)
  const valid = Number.isInteger(value) && value <= book.total

  return (
    <article className="card stack-s">
      <header className="row">
        <div className="grow">
          <h2>{book.title}</h2>
          {book.author && <span className="muted">{book.author}</span>}
        </div>
        <IconAction label={`تعديل ${book.title}`} onClick={() => onEdit(book)}><EditIcon size={20} /></IconAction>
      </header>
      <Progress label={`التقدم في ${book.title}`} value={book.page} max={book.total} />
      <span className="muted">صفحة {book.page} من {book.total}</span>
      <form
        className="add-line"
        onSubmit={(event) => {
          event.preventDefault()
          if (!valid) return
          update((state) => readTo(state, book.id, value, today))
          if (value === book.total) showToast('مبارك، أنهيت الكتاب.', () => update((state) => readTo(state, book.id, book.page, today)))
          setPage('')
        }}
      >
        <TextInput inputMode="numeric" aria-label={`وصلت في ${book.title} إلى صفحة`} placeholder="وصلت إلى صفحة…" maxLength={5} value={page} onChange={(event) => setPage(event.target.value)} />
        <Button type="submit" disabled={!valid}>سجّل</Button>
      </form>
    </article>
  )
}

export function Page() {
  const [data, update, ready] = useReading()
  const { today, relativeDay } = useDates()
  const { draft, open, patch, close } = useDraft('reading')
  useToolAdd(() => open(emptyBook()))
  if (!ready) return null
  const edit = (book) => open({ id: book.id, title: book.title, author: book.author, total: String(book.total), status: book.status })
  const pages = data.log[today] ?? 0
  const groups = { now: reading(data.books), later: later(data.books), done: finished(data.books) }

  return (
    <div className="tool-body stack">
      {data.books.length === 0 ? (
        <Empty title="ماذا تقرأ الآن؟" text="أضف كتابك، وسجّل أين وصلت كل يوم." action="أضف كتاباً" onAction={() => open(emptyBook())} />
      ) : (
        <>
          <div className="stack-s">
            <div className="home-line"><span>قراءة اليوم</span><strong>{pages} من {data.goal}</strong></div>
            <Progress label="صفحات اليوم" value={pages} max={data.goal} />
          </div>
          {groups.now.length > 0 && <div className="split">{groups.now.map((book) => <BookCard key={book.id} book={book} update={update} today={today} onEdit={edit} />)}</div>}
          {groups.later.length > 0 && (
            <Section title="لاحقاً" count={groups.later.length}>
              <ul className="list">
                {groups.later.map((book) => (
                  <li className="item" key={book.id}>
                    <button type="button" className="item-main" onClick={() => edit(book)}><span className="item-title">{book.title}</span>{book.author && <span className="item-meta">{book.author}</span>}</button>
                    <Button kind="ghost" onClick={() => update((state) => ({ books: state.books.map((item) => (item.id === book.id ? { ...item, status: 'reading' } : item)) }))}>ابدأ</Button>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {groups.done.length > 0 && (
            <Section title="كتب أنهيتها" count={groups.done.length}>
              <ul className="list">
                {groups.done.map((book) => (
                  <li className="item" key={book.id}>
                    <button type="button" className="item-main" onClick={() => edit(book)}><span className="item-title">{book.title}</span>{book.author && <span className="item-meta">{book.author}</span>}</button>
                    <span className="muted">{relativeDay(book.doneDay)}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </>
      )}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الكتاب' : 'كتاب جديد'}
          draft={draft}
          canSave={Boolean(draft.title.trim()) && validTotal(draft.total)}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'books', draft.id, 'تم حذف الكتاب.'); close() } : undefined}
          onSave={() => { update((state) => ({ books: saveBook(state.books, draft) })); close() }}
        >
          <Field label="اسم الكتاب"><TextInput data-autofocus maxLength={120} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <Field label="المؤلف"><TextInput placeholder="اختياري" maxLength={80} value={draft.author} onChange={(event) => patch({ author: event.target.value })} /></Field>
          <Field label="عدد الصفحات"><TextInput inputMode="numeric" maxLength={5} value={draft.total} onChange={(event) => patch({ total: event.target.value })} /></Field>
          <Field label="متى تقرؤه؟" group><ToolChoice label="متى تقرؤه؟" options={STATUS} value={draft.status} onChange={(status) => patch({ status })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useReading()
  return (
    <ToolSetting label="هدف اليوم" hint="بالصفحات">
      <Stepper label="هدف اليوم" min={1} max={200} value={data.goal} onChange={(goal) => update({ goal })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useReading()
  const { today } = useDates()
  const week = lastDays(today, 7).map((day) => ({ day, value: data.log[day] ?? 0 }))
  const total = Object.values(data.log).reduce((sum, pages) => sum + pages, 0)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'صفحات آخر 7 أيام', value: week.reduce((sum, item) => sum + item.value, 0) },
          { label: 'كل الصفحات', value: total },
          { label: 'كتب أنهيتها', value: finished(data.books).length },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card"><Bars label="الصفحات حسب اليوم" data={week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} /></div>
      </Section>
    </div>
  )
}

export function Home() {
  const [data, , ready] = useReading()
  const { today } = useDates()
  if (!ready) return null
  const book = reading(data.books)[0]
  if (!book) return <p className="muted">لا كتاب تقرؤه الآن.</p>
  const left = data.goal - (data.log[today] ?? 0)
  return (
    <div className="stack-s">
      <p className="item-title">{book.title}</p>
      <Progress label={`التقدم في ${book.title}`} value={book.page} max={book.total} />
      <p className="muted">{left > 0 ? `بقي لهدف اليوم ${countOf(left, WORDS.page)}` : 'أتممت هدف اليوم.'}</p>
    </div>
  )
}

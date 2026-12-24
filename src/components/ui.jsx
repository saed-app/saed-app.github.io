import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { addDays, addMonths, formatMonth, monthKey, useDates, weekdayName, WEEK_DAYS } from '../core/dates.js'
import { latinDigits, num } from '../core/numerals.js'
import { CheckIcon, ChevronStartIcon, BackIcon, CloseIcon, DeleteIcon, PlusIcon } from './Icons.jsx'
import { ToolChoice } from './ToolSettings.jsx'

// القطع المشتركة بين كل الأدوات، وتنسيقها في styles/tools.css

// النص تتغير أرقامه حسب إعداد المستخدم، والعنصر الجاهز يبقى كما هو
const shown = (value) => (typeof value === 'string' || typeof value === 'number' ? num(value) : value)

export function Button({ kind = 'primary', className = '', children, ...props }) {
  return (
    <button type="button" className={`btn is-${kind} pressable ${className}`} {...props}>
      {children}
    </button>
  )
}

// زر صغير بأيقونة فقط، وlabel لقارئ الشاشة
export function IconAction({ label, children, className = '', ...props }) {
  return (
    <button type="button" className={`icon-action pressable ${className}`} aria-label={label} {...props}>
      {children}
    </button>
  )
}

export function Check({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={`check pressable${checked ? ' is-checked' : ''}`}
      onClick={(event) => {
        event.stopPropagation()
        onChange(!checked)
      }}
    >
      {checked && <CheckIcon size={18} />}
    </button>
  )
}

export function Section({ title, count, action, children, className = '' }) {
  return (
    <section className={`section ${className}`}>
      <header className="section-head">
        <h2>{shown(title)}</h2>
        {count !== undefined && <span className="chip">{num(count)}</span>}
        {action}
      </header>
      {children}
    </section>
  )
}

// الصفحة قبل أول عنصر. الإضافة من سطر الكتابة أسفلها أو من خانتها
export function Empty({ title, text }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {text && <p>{shown(text)}</p>}
    </div>
  )
}

export function Field({ label, hint, children, group = false }) {
  const Root = group ? 'div' : 'label'
  return (
    <Root className="form-field" {...(group ? { role: 'group', 'aria-label': label } : {})}>
      <span className="form-label">{label}</span>
      {children}
      {hint && <span className="form-hint">{shown(hint)}</span>}
    </Root>
  )
}

export const TextInput = ({ className = '', ...props }) => (
  <input type="text" className={`field ${className}`} autoComplete="off" {...props} />
)

// مربع كتابة يطول مع النص
export function TextArea({ className = '', value, minRows = 2, ...props }) {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 4}px`
  }, [value])
  return <textarea ref={box} rows={minRows} className={`field ${className}`} value={value} {...props} />
}

export function Stepper({ value, onChange, min = 0, max = 999, step = 1, label, format = String }) {
  const move = (next) => onChange(Math.min(max, Math.max(min, next)))
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="pressable" aria-label={`إنقاص ${label}`} disabled={value <= min} onClick={() => move(value - step)}>
        −
      </button>
      <output>{shown(format(value))}</output>
      <button type="button" className="pressable" aria-label={`زيادة ${label}`} disabled={value >= max} onClick={() => move(value + step)}>
        +
      </button>
    </div>
  )
}

// اختيار اليوم: أزرار سريعة، أو بعد عدد من الأيام، أو من التقويم
export function DayPicker({ value, onChange, allowNone = false, past = false, label = 'الموعد' }) {
  const { today, relativeDay, formatDay } = useDates()
  const [after, setAfter] = useState('')
  // past: لما حدث فعلاً مثل المصروفات، فالأزرار اليوم وأمس ولا تاريخ قادم
  const quick = past
    ? [
        { value: today, label: 'اليوم' },
        { value: addDays(today, -1), label: 'أمس' },
      ]
    : [
        { value: today, label: 'اليوم' },
        { value: addDays(today, 1), label: 'غداً' },
        { value: addDays(today, 7), label: 'بعد أسبوع' },
      ]
  if (allowNone) quick.push({ value: null, label: 'بلا موعد' })

  function handleAfter(event) {
    const text = latinDigits(event.target.value).replace(/\D/g, '').slice(0, 4)
    setAfter(text)
    if (text) onChange(addDays(today, Number(text)))
  }

  const near = value ? relativeDay(value) : ''
  const full = value ? formatDay(value) : ''

  return (
    <Field label={label} group hint={value ? (near === full ? full : `${near}، ${full}`) : undefined}>
      <ToolChoice label={label} options={quick} value={value} onChange={(day) => { setAfter(''); onChange(day) }} />
      <div className="day-more">
        {!past && (
          <label className="day-after">
            بعد
            <input className="field" inputMode="numeric" aria-label="بعد كم يوم" value={after} onChange={handleAfter} />
            يوماً
          </label>
        )}
        <input
          type="date"
          className="field"
          aria-label="تاريخ آخر"
          max={past ? today : undefined}
          value={value ?? ''}
          onChange={(event) => {
            setAfter('')
            if (event.target.value) onChange(event.target.value)
          }}
        />
      </div>
    </Field>
  )
}

// أيام الأسبوع حسب بداية الأسبوع في الإعدادات. القيمة أرقام: 0 الأحد
export function WeekdayPicker({ value, onChange }) {
  const { weekStart } = useDates()
  const first = Math.max(0, WEEK_DAYS.indexOf(weekStart))
  return (
    <div className="tool-choice" role="group" aria-label="أيام الأسبوع">
      {Array.from({ length: 7 }, (_, index) => (first + index) % 7).map((day) => {
        const selected = value.includes(day)
        return (
          <button
            key={day}
            type="button"
            aria-pressed={selected}
            className={`tool-choice-option pressable${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(selected ? value.filter((other) => other !== day) : [...value, day].sort())}
          >
            {weekdayName(day)}
          </button>
        )
      })}
    </div>
  )
}

// التنقل بين الأشهر: السابق يميناً والتالي يساراً
export function MonthNav({ month, onChange, max }) {
  return (
    <div className="month-nav">
      <IconAction label="الشهر السابق" onClick={() => onChange(addMonths(month, -1))}>
        <BackIcon size={22} />
      </IconAction>
      <h2>{formatMonth(month)}</h2>
      <IconAction
        label="الشهر التالي"
        disabled={Boolean(max) && monthKey(month) >= monthKey(max)}
        onClick={() => onChange(addMonths(month, 1))}
      >
        <ChevronStartIcon size={22} />
      </IconAction>
    </div>
  )
}

// نافذة: تصعد من الأسفل في الجوال والتابلت، وفي الوسط على اللابتوب
export function Sheet({ title, onClose, children, locked = false }) {
  const panel = useRef(null)
  const latestClose = useRef(onClose)
  useEffect(() => {
    latestClose.current = onClose
  })

  useEffect(() => {
    const app = document.querySelector('.app')
    const opener = document.activeElement
    app?.setAttribute('inert', '')
    const first = panel.current.querySelector('[data-autofocus]') ?? panel.current
    first.focus({ preventScroll: true })
    function handleKey(event) {
      if (event.key === 'Escape') latestClose.current()
      if (event.key !== 'Tab') return
      const items = [...panel.current.querySelectorAll('button:not(:disabled), input, textarea, select')]
      const edge = event.shiftKey ? items[0] : items.at(-1)
      if (document.activeElement !== edge) return
      event.preventDefault()
      ;(event.shiftKey ? items.at(-1) : items[0])?.focus()
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      app?.removeAttribute('inert')
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <div
      className="overlay"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget && !locked) onClose()
      }}
    >
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={panel}>
        <header className="sheet-head">
          <h2>{title}</h2>
          <IconAction label="إغلاق" onClick={onClose}>
            <CloseIcon size={22} />
          </IconAction>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  )
}

// نافذة إضافة أو تعديل. الضغط خارجها لا يغلقها إذا كُتب فيها شيء
export function FormSheet({ title, draft, canSave, saveLabel = 'حفظ', onSave, onClose, onDelete, children }) {
  const [initial] = useState(() => JSON.stringify(draft))
  return (
    <Sheet title={title} onClose={onClose} locked={JSON.stringify(draft) !== initial}>
      <form
        className="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (canSave) onSave()
        }}
      >
        <div className="form-body">{children}</div>
        <footer className="form-actions">
          <Button type="submit" disabled={!canSave}>
            {saveLabel}
          </Button>
          <Button kind="ghost" onClick={onClose}>
            إلغاء
          </Button>
          {onDelete && (
            <IconAction label="حذف" className="is-danger" onClick={onDelete}>
              <DeleteIcon size={22} />
            </IconAction>
          )}
        </footer>
      </form>
    </Sheet>
  )
}

export function Progress({ value, max, label }) {
  const ratio = max > 0 ? Math.min(1, value / max) : 0
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span style={{ width: `${ratio * 100}%` }} />
    </div>
  )
}

// أرقام رئيسية في الإحصائيات
export function Stats({ items }) {
  return (
    <dl className="stats">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <dt>{num(item.label)}</dt>
          <dd>{shown(item.value)}</dd>
          {item.hint && <span>{shown(item.hint)}</span>}
        </div>
      ))}
    </dl>
  )
}

// أعمدة لقيم متتابعة مثل أيام الأسبوع. الأول يميناً، والعمود المميز برتقالي، والقيمة مكتوبة فوق كل عمود
export function Bars({ data, label, format = String }) {
  const max = Math.max(1, ...data.map((item) => item.value))
  if (!data.some((item) => item.value > 0)) return <p className="muted">لا شيء هنا بعد.</p>
  return (
    <ul className="bars" aria-label={label}>
      {data.map((item) => (
        <li key={item.key ?? item.label} title={num(`${item.title ?? item.label}: ${format(item.value)}`)}>
          <span className="bars-value">{item.value > 0 ? num(format(item.value)) : ''}</span>
          <span className="bars-track" aria-hidden="true">
            <span className={item.highlight ? 'is-highlight' : ''} style={{ height: `${(item.value / max) * 100}%` }} />
          </span>
          <span className="bars-label">{num(item.label)}</span>
        </li>
      ))}
    </ul>
  )
}

// أشرطة أفقية للمقارنة بين أسماء، مثل المصروفات حسب التصنيف
export function Ranks({ data, label, format = String, max }) {
  const top = max ?? Math.max(1, ...data.map((item) => item.value))
  return (
    <ul className="ranks" aria-label={label}>
      {data.map((item) => (
        <li key={item.key ?? item.label}>
          <span className="ranks-label">{item.label}</span>
          <span className="ranks-value">{num(format(item.value))}</span>
          <span className="ranks-track" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (item.value / top) * 100)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export function SearchField({ value, onChange, label }) {
  return (
    <input type="search" className="field" aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} />
  )
}

// إضافة أسماء وحذفها، مثل تصنيفات الملاحظات والمصروفات
export function NamesEditor({ names, onChange, label, placeholder }) {
  const [text, setText] = useState('')
  const name = text.trim()

  function add(event) {
    event.preventDefault()
    if (name && !names.includes(name)) onChange([...names, name])
    setText('')
  }

  return (
    <div className="names">
      <ul>
        {names.map((item) => (
          <li key={item} className="chip">
            {item}
            <button type="button" aria-label={`حذف ${item}`} onClick={() => onChange(names.filter((other) => other !== item))}>
              <CloseIcon size={14} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add}>
        <TextInput aria-label={label} placeholder={placeholder} maxLength={24} value={text} onChange={(event) => setText(event.target.value)} />
        <Button kind="ghost" type="submit" disabled={!name}>
          أضف
        </Button>
      </form>
    </div>
  )
}

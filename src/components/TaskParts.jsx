import { useEffect, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDates } from '../core/dates.js'
import { useDraft } from '../core/toolData.js'
import { BackIcon, ChevronStartIcon, DeleteIcon } from './Icons.jsx'
import { Button, Check, IconAction, TextInput } from './ui.jsx'

// قطع تتكرر في أدوات الشغل

// سطر مهمة: علامة الإنجاز، ثم نصها، ثم أي إضافة في آخره
export function TaskLine({ task, onToggle, onOpen, start, end, meta, drag, active }) {
  const { today, relativeDay } = useDates()
  const day = task.day && !task.doneAt && task.day !== today ? relativeDay(task.day) : null
  return (
    <li
      className={`item${task.doneAt ? ' is-done' : ''}${active ? ' is-active' : ''}`}
      draggable={Boolean(drag)}
      onDragStart={drag && ((event) => {
        event.dataTransfer.setData('text/plain', task.id)
        event.dataTransfer.effectAllowed = 'move'
      })}
    >
      {start}
      <Check checked={Boolean(task.doneAt)} label={`إنجاز ${task.text}`} onChange={() => onToggle(task)} />
      {onOpen ? (
        <button type="button" className="item-main" onClick={() => onOpen(task)}>
          <span className="item-title">{task.text}</span>
          {(meta || day) && <span className="item-meta">{meta ?? day}</span>}
        </button>
      ) : (
        <span className="item-main">
          <span className="item-title">{task.text}</span>
          {(meta || day) && <span className="item-meta">{meta ?? day}</span>}
        </span>
      )}
      {end}
    </li>
  )
}

// المهام المفتوحة التي لم تدخل الأداة بعد. الضغط على المهمة يدخلها
export function TaskTray({ tasks, onPick, title = 'من مهامك', startOpen = false }) {
  const { relativeDay } = useDates()
  const [open, setOpen] = useState(startOpen)
  if (tasks.length === 0) return null
  return (
    <section>
      <button type="button" className="fold" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title} <span className="chip">{tasks.length}</span>
        <ChevronStartIcon size={20} />
      </button>
      {open && (
        <div className="tray">
          {tasks.slice(0, 60).map((task) => (
            <button type="button" key={task.id} className="tray-item pressable" onClick={() => onPick(task)}>
              {task.text}
              {task.day && <span>{relativeDay(task.day)}</span>}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

// كتابة سريعة في مكانها. ما كُتب ولم يُضف يبقى بعد إعادة التحميل
export function QuickAdd({ id, label, placeholder = label, button = 'أضف', onAdd, disabled = false, docked = false }) {
  const { draft, open } = useDraft(`quick:${id}`)
  const text = draft?.text ?? ''
  // docked: يظهر في مكان سطر الكتابة أسفل الشاشة، بدل مكانه داخل الصفحة
  const [slot, setSlot] = useState(null)
  useLayoutEffect(() => setSlot(docked ? document.getElementById('write-slot') : null), [docked])
  const form = (
    <form
      className="add-line"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim() || disabled) return
        onAdd(text.trim())
        open({ text: '' })
      }}
    >
      <TextInput id={`quick-${id}`} aria-label={label} placeholder={placeholder} maxLength={200} disabled={disabled} value={text} onChange={(event) => open({ text: event.target.value })} />
      <Button kind="ghost" type="submit" disabled={disabled || !text.trim()}>{button}</Button>
    </form>
  )
  return slot ? createPortal(form, slot) : form
}

export const focusQuickAdd = (id) => document.getElementById(`quick-${id}`)?.focus()

// أعلى صفحة العنصر المفتوح: الرجوع إلى القائمة، والحذف في آخر السطر
export function RecordBar({ back, onBack, onDelete }) {
  return (
    <div className="record-bar">
      <button type="button" className="fold" onClick={onBack}>
        <BackIcon size={20} />
        {back}
      </button>
      <IconAction label="حذف" className="is-danger" onClick={onDelete}>
        <DeleteIcon size={22} />
      </IconAction>
    </div>
  )
}

// بطاقات القائمة في الأدوات التي لكل عنصر فيها صفحة
export function RecordCard({ title, meta, badge, onOpen, children }) {
  return (
    <button type="button" className="card record-card pressable" onClick={onOpen}>
      <span className="record-head">
        <span className="item-title">{title}</span>
        {badge && <span className="chip">{badge}</span>}
      </span>
      {meta && <span className="item-meta">{meta}</span>}
      {children}
    </button>
  )
}

const RING = 2 * Math.PI * 45

// دائرة المؤقت. ratio بين 0 و1، وما بقي منه يظهر برتقالياً
export function TimerDial({ ratio, time, caption }) {
  return (
    <div className="timer">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="45" fill="none" stroke="var(--track)" strokeWidth="4" />
        <circle cx="50" cy="50" r="45" fill="none" stroke="var(--accent)" strokeWidth="4" strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.min(1, Math.max(0, ratio)))} />
      </svg>
      <div className="timer-inner">
        <span className="timer-time" role="timer">{time}</span>
        <span className="muted">{caption}</span>
      </div>
    </div>
  )
}

// تبقى الشاشة مضاءة ما دام المؤقت يعمل، إن سمح المتصفح
export function useWakeLock(running) {
  useEffect(() => {
    if (!running) return undefined
    let lock
    let ended = false
    navigator.wakeLock?.request('screen').then((value) => {
      lock = value
      if (ended) lock.release()
    }).catch(() => {})
    return () => {
      ended = true
      lock?.release()
    }
  }, [running])
}

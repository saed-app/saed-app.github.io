import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

// رسالة قصيرة أسفل الشاشة مع زر «تراجع» اختياري، وتختفي وحدها
let toast = null
const listeners = new Set()

function set(next) {
  toast = next
  listeners.forEach((listener) => listener())
}

export function showToast(text, onUndo) {
  set({ id: Date.now() + Math.random(), text, onUndo })
}

export const clearToast = () => set(null)

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export default function ToastHost() {
  const current = useSyncExternalStore(subscribe, () => toast)

  useEffect(() => {
    if (!current) return undefined
    const timer = setTimeout(clearToast, current.onUndo ? 6000 : 2600)
    return () => clearTimeout(timer)
  }, [current])

  if (!current) return null
  return createPortal(
    <div className="toast" role="status" key={current.id}>
      <span>{current.text}</span>
      {current.onUndo && (
        <button
          type="button"
          className="toast-action pressable"
          onClick={() => {
            current.onUndo()
            clearToast()
          }}
        >
          تراجع
        </button>
      )}
    </div>,
    document.body,
  )
}

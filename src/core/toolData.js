import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import { showToast } from '../components/Toast.jsx'
import { storage } from '../data/storage.js'
import { useScopedKey } from './profileContext.js'

// بيانات الأدوات: لكل أداة مخزن واحد مشترك، فصفحتها وإعداداتها وإحصائياتها والرئيسية ترى البيانات نفسها.
// كل تعديل يُحفظ فوراً عبر storage.js، فلا يضيع شيء عند إعادة تحميل التطبيق.
const stores = new Map()

function createStore(key, defaults) {
  const store = { key, defaults, value: defaults, ready: false, listeners: new Set() }

  store.emit = () => store.listeners.forEach((listener) => listener())
  store.load = async () => {
    const saved = await storage.get(key)
    if (saved && typeof saved === 'object') store.value = { ...defaults, ...saved }
    store.ready = true
    store.emit()
  }
  store.subscribe = (listener) => {
    store.listeners.add(listener)
    return () => store.listeners.delete(listener)
  }
  store.update = (change) => {
    // لا نحفظ قبل قراءة المحفوظ، حتى لا نكتب فوقه
    if (!store.ready) {
      store.loading.then(() => store.update(change))
      return
    }
    const patch = typeof change === 'function' ? change(store.value) : change
    if (!patch || patch === store.value) return
    store.value = { ...store.value, ...patch }
    storage.set(key, store.value).catch((error) => console.warn('تعذر حفظ بيانات الأداة', error))
    store.emit()
  }
  store.loading = store.load()
  return store
}

export function toolStore(key, defaults = {}) {
  if (!stores.has(key)) stores.set(key, createStore(key, defaults))
  return stores.get(key)
}

// إذا فُتح التطبيق في نافذتين، تصل تعديلات كل نافذة إلى الأخرى
storage.onExternalChange((key) => {
  const store = stores.get(key)
  if (store) store.load()
})

// للاختبارات فقط: يبدأ كل اختبار بمخازن جديدة
export function resetToolStores() {
  stores.clear()
}

// يحذف المخازن التي ينتهي مفتاحها بهذه النهاية، وما حُفظ منها
export async function dropStores(ending) {
  for (const key of [...stores.keys()]) if (key.endsWith(ending)) stores.delete(key)
  await storage.removeEnding(ending)
}

// مخزن الأداة في الوضع المفتوح (انظر profiles.js)
export const useToolStore = (key, defaults) => toolStore(useScopedKey(key), defaults)

export function useToolData(key, defaults) {
  const store = useToolStore(key, defaults)
  const value = useSyncExternalStore(store.subscribe, () => store.value)
  const ready = useSyncExternalStore(store.subscribe, () => store.ready)
  return [value, store.update, ready]
}

// قيم عدة مخازن معاً، مثل بيانات الأدوات المرتبطة بالمشاريع
export function useToolStores(list) {
  const last = useRef([])
  const names = list.map((store) => store.key).join('|')
  // المخازن نفسها ما دامت مفاتيحها لم تتغير
  const subscribe = useCallback((listener) => {
    const stops = list.map((store) => store.subscribe(listener))
    return () => stops.forEach((stop) => stop())
  }, [names])
  return useSyncExternalStore(subscribe, () => {
    const values = list.map((store) => store.value)
    if (values.length !== last.current.length || values.some((value, index) => value !== last.current[index])) last.current = values
    return last.current
  })
}

// ما يُكتب في نافذة إضافة أو تعديل: يُحفظ حرفاً بحرف، فإذا أُعيد تحميل التطبيق تعود النافذة بما فيها
export function useDraft(toolId) {
  const [{ draft }, update, ready] = useToolData(`draft:${toolId}`, NO_DRAFT)
  const open = useCallback((item) => update({ draft: item }), [update])
  const patch = useCallback(
    (change) => update((state) => (state.draft ? { draft: { ...state.draft, ...change } } : null)),
    [update],
  )
  const close = useCallback(() => update({ draft: null }), [update])
  return { draft: ready ? draft : null, open, patch, close }
}

const NO_DRAFT = { draft: null }

// يحذف عنصراً من قائمة، ويعيده إلى مكانه إذا ضغط المستخدم «تراجع»
export function removeWithUndo(update, list, id, message) {
  let removed
  let index
  update((state) => {
    index = state[list].findIndex((item) => item.id === id)
    removed = state[list][index]
    return { [list]: state[list].filter((item) => item.id !== id) }
  })
  if (!removed) return
  showToast(message, () => update((state) => ({ [list]: state[list].toSpliced(index, 0, removed) })))
}

export const patchItem = (items, id, change) => items.map((item) => (item.id === id ? { ...item, ...change } : item))

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

// ينفذ الدالة على فترات ما دامت الصفحة مفتوحة
export function useInterval(callback, ms) {
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  })
  useEffect(() => {
    if (ms === null) return undefined
    const timer = setInterval(() => latest.current(), ms)
    return () => clearInterval(timer)
  }, [ms])
}

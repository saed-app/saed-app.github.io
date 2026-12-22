import { completeTask, DATA as TASKS, emptyTask, groupTasks, saveTask, undoComplete } from '../tools/tasks/logic.js'
import { showToast } from '../components/Toast.jsx'
import { useDates } from './dates.js'
import { toolStore, useToolData } from './toolData.js'

// تقنيات ترتيب المهام أدوات مستقلة، لكنها ترى المهام نفسها: تكتب المهمة مرة واحدة وتجدها في كل أداة.
// كل أداة تحفظ عندها مكان المهمة فقط: place = { [رقم المهمة]: { spot, day, at } }
export const NO_PLACE = { place: {} }

const tasksStore = () => toolStore(TASKS.key, TASKS.defaults)

export function usePlacedTasks(DATA) {
  const [tasks, updateTasks, tasksReady] = useToolData(TASKS.key, TASKS.defaults)
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const dates = useDates()
  const { today } = dates
  const setItems = (change) => updateTasks((state) => ({ items: change(state.items) }))

  // change فارغ يخرج المهمة من الأداة دون حذفها. وأماكن المهام المحذوفة تُنظف هنا
  function setPlace(id, change) {
    update((state) => {
      const known = new Set(tasksStore().value.items.map((item) => item.id))
      const place = Object.fromEntries(Object.entries(state.place).filter(([key]) => known.has(key)))
      if (change) place[id] = { at: Date.now(), ...place[id], ...change }
      else delete place[id]
      return { place }
    })
  }

  function add(text, change, day = null) {
    const [task] = saveTask([], { ...emptyTask(), text, day }, today)
    setItems((items) => [...items, task])
    if (change) setPlace(task.id, change)
    return task.id
  }

  const rename = (id, text) => setItems((items) => items.map((item) => (item.id === id ? { ...item, text: text.trim() } : item)))
  const setDay = (id, day) =>
    setItems((items) => items.map((item) => (item.id === id ? { ...item, day, repeatFrom: day, time: day ? item.time : null, repeat: day ? item.repeat : null, setAt: Date.now() } : item)))

  // المتكررة تنتقل إلى موعدها التالي، ويبقى في الأداة ما أُنجز منها
  function toggle(task, onUndo) {
    if (task.doneAt) {
      setItems((items) => items.map((item) => (item.id === task.id ? { ...item, doneAt: null } : item)))
      return
    }
    const spot = data.place?.[task.id]
    setItems((items) => completeTask(items, task.id, today))
    const copy = task.repeat && spot ? tasksStore().value.items.find((item) => item.id === task.id)?.lastDone?.copy : null
    if (copy) {
      setPlace(copy, spot)
      setPlace(task.id, null)
    }
    showToast('أحسنت، تم الإنجاز.', () => {
      setItems((items) => undoComplete(items, task.id))
      if (copy) setPlace(task.id, spot)
      onUndo?.()
    })
  }

  function remove(id) {
    const removed = tasksStore().value.items.find((item) => item.id === id)
    const spot = data.place?.[id]
    setItems((items) => items.filter((item) => item.id !== id))
    showToast('تم حذف المهمة.', () => {
      setItems((items) => [...items, removed])
      if (spot) setPlace(id, spot)
    })
  }

  const groups = groupTasks(tasks.items, today)
  return {
    data,
    update,
    ready: ready && tasksReady,
    dates,
    items: tasks.items,
    open: [...groups.late, ...groups.today, ...groups.next, ...groups.someday],
    groups,
    setPlace,
    add,
    rename,
    setDay,
    toggle,
    remove,
  }
}

// ما يظهر في أجزاء الأداة: المفتوح أولاً، ثم ما أُنجز اليوم
export function placedIn({ items, data, dates }, { daily = false, doneDays = 1 } = {}) {
  const since = new Date(`${dates.today}T00:00`).getTime() - (doneDays - 1) * 86400000
  return items
    .filter((item) => {
      const place = data.place[item.id]
      if (!place) return false
      if (daily) return place.day === dates.today && (!item.doneAt || data.showDone)
      return !item.doneAt || (data.showDone && item.doneAt >= since)
    })
    .map((item) => ({ ...item, place: data.place[item.id] }))
    .sort((a, b) => Boolean(a.doneAt) - Boolean(b.doneAt) || a.place.at - b.place.at)
}

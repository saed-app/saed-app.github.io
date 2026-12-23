import { completeTask, DATA as TASKS, emptyTask, FIXED, groupTasks, reopenTask, saveTask, undoComplete } from '../tools/tasks/logic.js'
import { showToast } from '../components/Toast.jsx'
import { useDates } from './dates.js'
import { usePlace } from './profileContext.js'
import { isResting, putIn, setPlaces, takeOut, tasksIn } from './taskPlaces.js'
import { toolStore, useToolData } from './toolData.js'

const tasksStore = () => toolStore(TASKS.key, TASKS.defaults)

// مهام التقنية: ما كُتب فيها أو شاركه المستخدم معها فقط. انظر taskPlaces.js
export function usePlacedTasks(DATA) {
  const tool = usePlace(DATA.key.replace('tool:', ''))
  const [tasks, updateTasks, tasksReady] = useToolData(TASKS.key, TASKS.defaults)
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const dates = useDates()
  const { today } = dates
  const setItems = (change) => updateTasks((state) => ({ items: change(state.items) }))
  const items = tasksIn(tasks.items, tool).filter((item) => !isResting(item, today))

  const setPlace = (id, change) => setItems((all) => putIn(all, id, tool, change))

  // مهمة جديدة أو معدّلة. where الأدوات التي تظهر فيها، و change مكانها هنا
  function write({ id, text, fixed, where = [tool], project }, change) {
    const made = id ? null : saveTask([], { ...emptyTask(), text, fixed: Boolean(fixed) }, today)[0]
    const kind = fixed ? FIXED : fixed === false ? { fixed } : {}
    const key = id ?? made.id
    setItems((all) => {
      const next = setPlaces(made ? [...all, made] : all.map((item) => (item.id === id ? { ...item, text: text.trim(), ...kind } : item)), key, { where, project })
      return change && where.includes(tool) ? putIn(next, key, tool, change) : next
    })
    return key
  }

  // مهام من أداة أخرى تظهر هنا أيضاً: [[رقم المهمة، مكانها]]
  function fill(rows, onUndo) {
    const before = new Map(tasksStore().value.items.map((item) => [item.id, item.in]))
    const now = Date.now()
    setItems((all) => rows.reduce((list, [id, change], index) => putIn(list, id, tool, { at: now + index, ...change }), all))
    showToast('تمت تعبئة القالب.', () => {
      const ids = new Set(rows.map(([id]) => id))
      setItems((all) => all.map((item) => (ids.has(item.id) ? { ...item, in: before.get(item.id) } : item)))
      onUndo?.()
    })
  }

  function toggle(task, onUndo) {
    if (task.doneAt) {
      setItems((all) => reopenTask(all, task.id))
      return
    }
    setItems((all) => completeTask(all, task.id, today))
    showToast('أحسنت، تم الإنجاز.', () => {
      setItems((all) => undoComplete(all, task.id))
      onUndo?.()
    })
  }

  // تخرج من هنا، وتبقى في الأدوات الأخرى إن كانت فيها
  function remove(id) {
    const removed = tasksStore().value.items.find((item) => item.id === id)
    if (!removed) return
    setItems((all) => takeOut(all, id, tool))
    const stays = tasksStore().value.items.some((item) => item.id === id)
    showToast(stays ? 'خرجت من هنا، وبقيت في أداتها الأخرى.' : 'تم حذف المهمة.', () =>
      setItems((all) => (all.some((item) => item.id === id) ? all.map((item) => (item.id === id ? removed : item)) : [...all, removed])),
    )
  }

  const groups = groupTasks(items, today)
  return {
    tool,
    data: { ...data, place: Object.fromEntries(items.map((item) => [item.id, item.in?.[tool] ?? {}])) },
    update,
    ready: ready && tasksReady,
    dates,
    items,
    all: tasks.items,
    setItems,
    open: [...groups.late, ...groups.today, ...groups.next, ...groups.someday],
    setPlace,
    add: (text, change) => write({ text }, change ?? {}),
    write,
    fill,
    toggle,
    remove,
  }
}

// في الخطط اليومية: ما وُضع في خطة اليوم، ومعه المهام الثابتة
export const inToday = ({ place, fixed, doneAt }, today) => place.day === today || Boolean(fixed && !doneAt)

// ما يظهر في أجزاء الأداة: المفتوح أولاً، ثم ما أُنجز اليوم إذا اختار المستخدم إظهاره
export function placedIn({ items, data, dates }, { daily = false, doneDays = 1, showDone = data.keepDone } = {}) {
  const since = new Date(`${dates.today}T00:00`).getTime() - (doneDays - 1) * 86400000
  return items
    .map((item) => ({ ...item, place: data.place[item.id] }))
    .filter(({ place, doneAt, fixed }) => {
      if (daily) return inToday({ place, fixed, doneAt }, dates.today) && (!doneAt || showDone)
      return !doneAt || (showDone && doneAt >= since)
    })
    .sort((a, b) => Boolean(a.doneAt) - Boolean(b.doneAt) || a.place.at - b.place.at)
}

import { storage } from '../data/storage.js'

// كل المهام في مخزن واحد، وكل مهمة تعرف الأدوات التي تظهر فيها ومكانها في كل أداة:
//   in = { matrix: { spot, day, at }, tasks: {} }
// المهمة المكتوبة في تقنية تظهر فيها وحدها، ولا تصل إلى غيرها إلا إذا شاركها المستخدم.
// وإذا كان للأداة أكثر من وضع فلكل وضع مكانه، مثل matrix@k3x (انظر profileContext.js).
// ومهمة ليس فيها in كُتبت في «المهام»، فهي هناك وحدها.
export const placesOf = (item) => item.in ?? { tasks: {} }
export const isIn = (item, tool) => tool in placesOf(item)
export const tasksIn = (items, tool) => items.filter((item) => isIn(item, tool))

// «المهام» بأي وضع من أوضاعها
export const isTasksPlace = (place) => place === 'tasks' || place.startsWith('tasks@')

// مشروع المهمة هو مكانها في أداة المشاريع
export const isProjectsPlace = (place) => place === 'projects' || place.startsWith('projects@')
export const projectOf = (item) => Object.entries(placesOf(item)).find(([place]) => isProjectsPlace(place))?.[1].spot ?? null

// المهمة الثابتة ترجع كل يوم دون موعد ولا تتأخر. إذا أُنجزت اليوم اختفت إلى الغد، وبقيت منها نسخة منجزة للتقرير
export const isResting = (item, today) => Boolean(item.fixed) && !item.doneAt && item.doneOn === today

// التذكير والتكرار يُضبطان في «المهام»، فإذا خرجت المهمة منها توقفا
const withPlaces = (item, places) => ({ ...item, in: places, ...(Object.keys(places).some(isTasksPlace) ? {} : { time: null, repeat: null }) })

export const putIn = (items, id, tool, change = {}) =>
  items.map((item) => (item.id === id ? withPlaces(item, { ...placesOf(item), [tool]: { at: Date.now(), ...placesOf(item)[tool], ...change } }) : item))

// تخرج من أداة واحدة، ولا تُحذف إلا إذا لم تبقَ في غيرها
export function takeOut(items, id, tool) {
  return items.flatMap((item) => {
    if (item.id !== id) return [item]
    const { [tool]: _, ...rest } = placesOf(item)
    return Object.keys(rest).length ? [withPlaces(item, rest)] : []
  })
}

// يجعلها في هذه الأدوات فقط، ويبقى مكانها في كل أداة كانت فيها
export const setTools = (items, id, tools) =>
  items.map((item) => (item.id === id ? withPlaces(item, Object.fromEntries(tools.map((tool) => [tool, placesOf(item)[tool] ?? { at: Date.now() }]))) : item))

// ومعها مشروعها إذا اختاره المستخدم
export function setPlaces(items, id, { where, project }) {
  const next = setTools(items, id, where)
  const place = where.find(isProjectsPlace)
  if (!place || !project || projectOf(next.find((item) => item.id === id)) === project) return next
  return putIn(next, id, place, { spot: project, at: Date.now() })
}

// ترتيب المهمة من 0 (الأولى) إلى 1 (تُترك): من جزئها في التقنية التي جاءت منها، وإلا فمن موعدها
export function rankOf(task, source, today) {
  const rank = source.holdsTasks.ranks?.[placesOf(task)[source.id]?.spot]
  if (rank !== undefined) return rank
  if (task.fixed) return 0.1
  if (!task.day) return 0.45
  if (task.day > today) return 0.35
  return task.day < today ? 0 : 0.1
}

// ما يمكن أن نأخذه من أداة أخرى: المفتوح الذي ليس هنا، والأهم أولاً
export function tasksFrom(items, source, target, today) {
  return tasksIn(items, source.id)
    .filter((item) => !item.doneAt && !isResting(item, today) && !isIn(item, target))
    .map((item) => ({ ...item, rank: rankOf(item, source, today) }))
    .sort((a, b) => a.rank - b.rank || (a.day ?? '9').localeCompare(b.day ?? '9') || (placesOf(a)[source.id].at ?? a.createdAt) - (placesOf(b)[source.id].at ?? b.createdAt))
}

// التعبئة التلقائية: كل مهمة في أقرب جزء لترتيبها ما دام فيه مكان. والناتج اقتراح يعدّله المستخدم قبل الحفظ
//   room   { [spot]: كم بقي فيه }، وما ليس فيه عدد فهو مفتوح
//   until  لا نقترح لخطة اليوم مهمة موعدها بعده
export function distribute(tasks, spots, { room = {}, until, max = Infinity } = {}) {
  const left = { ...room }
  const picks = {}
  const usable = spots.filter((spot) => spot.auto !== false)
  for (const task of tasks) {
    if (Object.keys(picks).length >= max) break
    if (until && task.day > until) continue
    const open = usable.filter((spot) => left[spot.value] === undefined || left[spot.value] > 0)
    if (!open.length) break
    const best = open.reduce((a, b) => (Math.abs(b.rank - task.rank) < Math.abs(a.rank - task.rank) ? b : a))
    picks[task.id] = best.value
    if (left[best.value] !== undefined) left[best.value] -= 1
  }
  return picks
}

// في 0.5.0 كان مكان المهمة محفوظاً في كل تقنية. ننقله إلى المهمة نفسها مرة واحدة عند فتح التطبيق
export async function moveOldPlaces() {
  const tasks = await storage.get('tool:tasks')
  if (!tasks?.items) return
  let { items } = tasks
  for (const tool of ['matrix', 'plan135', 'kanban', 'abcde', 'moscow', 'effort', 'ivylee', 'batch', 'projects']) {
    const data = await storage.get(`tool:${tool}`)
    if (!data?.place) continue
    const { place, ...rest } = data
    for (const [id, spot] of Object.entries(place)) items = putIn(items, id, tool, spot)
    await storage.set('tool:tasks', { ...tasks, items })
    await storage.set(`tool:${tool}`, rest)
  }
}

// أدوات حُذفت من التطبيق في 0.8.0 وكانت فيها مهام
const REMOVED = ['abcde', 'moscow', 'ivylee', 'batch']

// مهام الأدوات المحذوفة تنتقل إلى «المهام»، إلا إذا كانت في أداة أخرى باقية فتبقى فيها وحدها.
// وإذا انتقلت مهمة مفتوحة ولم تكن «المهام» مضافة، تأخذ مكان الأداة المحذوفة حتى يجد المستخدم مهامه
export async function leaveRemovedTools() {
  const tasks = await storage.get('tool:tasks')
  if (!tasks?.items?.some((item) => REMOVED.some((tool) => isIn(item, tool)))) return
  let moved = false
  const items = tasks.items.map((item) => {
    if (!REMOVED.some((tool) => isIn(item, tool))) return item
    const rest = Object.fromEntries(Object.entries(placesOf(item)).filter(([tool]) => !REMOVED.includes(tool)))
    if (Object.keys(rest).length) return { ...item, in: rest }
    if (!item.doneAt) moved = true
    return { ...item, in: { tasks: {} } }
  })
  const enabled = await storage.get('enabledTools', [])
  if (moved && Array.isArray(enabled) && !enabled.includes('tasks')) {
    const at = enabled.findIndex((tool) => REMOVED.includes(tool))
    await storage.set('enabledTools', at < 0 ? [...enabled, 'tasks'] : [...enabled.slice(0, at), 'tasks', ...enabled.slice(at)])
  }
  await storage.set('tool:tasks', { ...tasks, items })
}

import { useContext } from 'react'
import { showToast } from '../components/Toast.jsx'
import { DATA as TASKS } from '../tools/tasks/logic.js'
import { useEnabledTools } from './enabledToolsContext.js'
import { placeOf, ProfileContext } from './profileContext.js'
import { takeOut, tasksIn } from './taskPlaces.js'
import { dropStores, newId, toolStore, useToolData } from './toolData.js'

// أوضاع الأدوات: استخدامان أو أكثر للأداة نفسها، ولكل وضع ضبطه وما فيه وتقريره.
// المحفوظ: { [الأداة]: { main: اسم الوضع الأساسي، active: رقم المفتوح، list: [{ id, name }] } }
const KEY = 'profiles'
const NONE = {}
const MAIN_NAME = 'الأساسي'

export const profileStore = () => toolStore(KEY, NONE)

// أوضاع الأداة، وأولها الأساسي ورقمه null. و text ما كتبه المستخدم، و name ما يُعرض
export function profilesOf(saved, toolId) {
  const { main = '', list = [] } = saved[toolId] ?? {}
  return [
    { id: null, text: main, name: main.trim() || MAIN_NAME },
    ...list.map(({ id, name }, index) => ({ id, text: name, name: name.trim() || `وضع ${index + 2}` })),
  ]
}

// اسم الأداة، ومعه اسم الوضع إذا كان لها أكثر من وضع
export const titleOf = (tool, profiles, profile) => (profiles.length > 1 ? `${tool.name}: ${profile.name}` : tool.name)

export const profileData = (tool, profile) => toolStore(`tool:${placeOf(tool.id, profile)}`, tool.data.defaults)

// بيانات كل أوضاع الأداة، ولو لم تُفتح صفحتها
export const storesOf = (saved, tool) => profilesOf(saved, tool.id).map((profile) => profileData(tool, profile.id))

export const selectProfile = (toolId, id) => profileStore().update((saved) => ({ [toolId]: { ...saved[toolId], active: id } }))

export const useSavedProfiles = () => useToolData(KEY, NONE)

export function useProfiles(toolId) {
  const [saved, update, ready] = useSavedProfiles()
  const profiles = profilesOf(saved, toolId)
  const change = (patch) => update((state) => ({ [toolId]: { ...state[toolId], ...patch(state[toolId]?.list ?? []) } }))

  return {
    ready,
    profiles,
    active: profiles.find((profile) => profile.id === saved[toolId]?.active) ?? profiles[0],
    select: (id) => selectProfile(toolId, id),
    // الجديد يُفتح مباشرة ليضبطه المستخدم
    add(name, main) {
      const id = newId()
      change((list) => ({ list: [...list, { id, name: name.trim() }], active: id, ...(main === undefined ? {} : { main }) }))
    },
    rename: (id, name) => change((list) => (id ? { list: list.map((item) => (item.id === id ? { ...item, name } : item)) } : { main: name })),
    // يُحذف الوضع وكل ما فيه، وتبقى المهام التي في أداة أو وضع آخر
    async remove(id) {
      const place = placeOf(toolId, id)
      change((list) => ({ list: list.filter((item) => item.id !== id), active: null }))
      toolStore(TASKS.key, TASKS.defaults).update(({ items }) => {
        const here = tasksIn(items, place)
        return here.length ? { items: here.reduce((all, task) => takeOut(all, task.id, place), items) } : null
      })
      await dropStores(`@${id}`)
    },
  }
}

// كل مكان يحمل مهاماً: الأدوات المضافة التي فيها مهام، وكل وضع منها مكان وحده
export function useTaskHolders() {
  const { enabledTools } = useEnabledTools()
  const [saved] = useSavedProfiles()
  return enabledTools
    .filter((tool) => tool.holdsTasks)
    .flatMap((tool) => {
      const profiles = profilesOf(saved, tool.id)
      return profiles.map((profile) => ({ id: placeOf(tool.id, profile.id), name: titleOf(tool, profiles, profile), holdsTasks: tool.holdsTasks }))
    })
}

// في أدوات الوقت: لا يعمل مؤقتان معاً، فالبدء في وضع يوقف ما يعمل في غيره.
// change تعيد التعديل الذي يوقف المؤقت، أو null إذا كان متوقفاً
export function useStopOthers(DATA) {
  const scope = useContext(ProfileContext)
  const toolId = DATA.key.replace('tool:', '')
  return (change) => {
    for (const { id, name } of profilesOf(profileStore().value, toolId)) {
      if (id === (scope?.profile ?? null)) continue
      const store = toolStore(`tool:${placeOf(toolId, id)}`, DATA.defaults)
      if (!change(store.value)) continue
      store.update(change)
      showToast(`توقف المؤقت في «${name}».`)
    }
  }
}

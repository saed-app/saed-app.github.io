import { newId } from '../../core/toolData.js'

export const DATA = {
  key: 'tool:shopping',
  // bought: { حليب: عدد المرات } لاقتراح ما تشتريه كثيراً
  defaults: { items: [], bought: {}, suggest: true },
}

// يضيف كل سطر غرضاً، ولا يكرر ما لم يُشترَ بعد. والمشترى سابقاً يعود إلى القائمة
export function addItems(items, names) {
  let next = items
  for (const name of names.map((text) => text.trim()).filter(Boolean)) {
    const same = next.find((item) => item.text === name)
    if (same) next = next.map((item) => (item === same ? { ...item, done: false } : item))
    else next = [...next, { id: newId(), text: name, done: false }]
  }
  return next
}

export function toggleItem(state, id) {
  const item = state.items.find((other) => other.id === id)
  const times = Math.max(0, (state.bought[item.text] ?? 0) + (item.done ? -1 : 1))
  return {
    items: state.items.map((other) => (other.id === id ? { ...other, done: !other.done } : other)),
    bought: { ...state.bought, [item.text]: times },
  }
}

export const ranked = (bought) =>
  Object.entries(bought).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))

export const suggestions = ({ items, bought }) =>
  ranked(bought).filter(({ label }) => !items.some((item) => item.text === label)).slice(0, 8).map(({ label }) => label)

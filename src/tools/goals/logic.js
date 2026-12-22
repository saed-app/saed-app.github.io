import { newId } from '../../core/toolData.js'

export const DATA = { key: 'tool:goals', defaults: { items: [], showDone: true } }

export const emptyGoal = () => ({ id: null, title: '', deadline: null })

export function saveGoal(items, draft, today) {
  const goal = { ...draft, title: draft.title.trim() }
  if (!draft.id) return [...items, { ...goal, id: newId(), steps: [], since: today, doneDay: null }]
  return items.map((item) => (item.id === draft.id ? { ...item, ...goal } : item))
}

export function progress(goal) {
  const done = goal.steps.filter((step) => step.doneDay).length
  if (goal.doneDay) return { done, total: goal.steps.length, percent: 100 }
  return { done, total: goal.steps.length, percent: goal.steps.length ? Math.round((done / goal.steps.length) * 100) : 0 }
}

const changeGoal = (items, id, change) => items.map((goal) => (goal.id === id ? { ...goal, ...change(goal) } : goal))

export const addStep = (items, id, text) =>
  changeGoal(items, id, (goal) => ({ steps: [...goal.steps, { id: newId(), text: text.trim(), doneDay: null }] }))

export const removeStep = (items, id, stepId) =>
  changeGoal(items, id, (goal) => ({ steps: goal.steps.filter((step) => step.id !== stepId) }))

export const toggleStep = (items, id, stepId, today) =>
  changeGoal(items, id, (goal) => ({
    steps: goal.steps.map((step) => (step.id === stepId ? { ...step, doneDay: step.doneDay ? null : today } : step)),
  }))

export const setGoalDone = (items, id, day) => changeGoal(items, id, () => ({ doneDay: day }))

export const openGoals = (items) =>
  items.filter((goal) => !goal.doneDay).sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))

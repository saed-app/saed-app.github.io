import { newId } from '../../core/toolData.js'
import { formatNumber, parseNumber } from '../../core/words.js'

export const DATA = { key: 'tool:recipes', defaults: { items: [], servings: 4 } }

export const emptyRecipe = (servings) => ({ id: null, title: '', servings, ingredients: '', steps: '' })

export const lines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean)

export function saveRecipe(items, draft) {
  const recipe = { ...draft, title: draft.title.trim() }
  if (!draft.id) return [...items, { ...recipe, id: newId(), favorite: false, cooked: 0, createdAt: Date.now() }]
  return items.map((item) => (item.id === draft.id ? { ...item, ...recipe } : item))
}

const AMOUNT = /[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?(?:\s*\/\s*[0-9٠-٩]+)?/

// يضرب أول رقم في السطر حسب عدد الأشخاص: «2 كوب أرز» لأربعة تصبح «4 كوب أرز» لثمانية
export function scale(line, factor) {
  if (factor === 1) return line
  return line.replace(AMOUNT, (match) => {
    const [top, bottom] = match.split('/').map(parseNumber)
    if (bottom === 0) return match
    return formatNumber((top / (bottom ?? 1)) * factor)
  })
}

export function visibleRecipes(items, query) {
  const words = query.trim()
  return items
    .filter((item) => `${item.title}\n${item.ingredients}`.includes(words))
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.createdAt - a.createdAt)
}

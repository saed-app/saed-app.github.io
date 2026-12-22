import { useState } from 'react'
import { StarIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Empty, Field, FormSheet, Ranks, SearchField, Section, Sheet, Stats as StatTiles, Stepper, TextArea, TextInput } from '../../components/ui.jsx'
import { useEnabledTools } from '../../core/enabledToolsContext.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { patchItem, removeWithUndo, useDraft, useToolData } from '../../core/toolData.js'
import { countOf, WORDS } from '../../core/words.js'
import { addItems, DATA as SHOPPING } from '../shopping/logic.js'
import { DATA, emptyRecipe, lines, saveRecipe, scale, visibleRecipes } from './logic.js'

const useRecipes = () => useToolData(DATA.key, DATA.defaults)

function RecipeSheet({ recipe, update, onEdit, onClose }) {
  const [servings, setServings] = useState(recipe.servings)
  const [, updateShopping] = useToolData(SHOPPING.key, SHOPPING.defaults)
  const { isEnabled } = useEnabledTools()
  const ingredients = lines(recipe.ingredients).map((line) => scale(line, servings / recipe.servings))
  const steps = lines(recipe.steps)
  const change = (patch) => update((state) => ({ items: patchItem(state.items, recipe.id, patch) }))

  return (
    <Sheet title={recipe.title} onClose={onClose}>
      <div className="sheet-body">
        <div className="form-inline">
          <span className="form-label">لكم شخص؟</span>
          <Stepper label="عدد الأشخاص" min={1} max={50} value={servings} onChange={setServings} />
        </div>
        {ingredients.length > 0 && (
          <Section title="المقادير">
            <ul className="recipe-lines">{ingredients.map((line, index) => <li key={index}>{line}</li>)}</ul>
          </Section>
        )}
        {steps.length > 0 && (
          <Section title="الطريقة">
            <ol className="recipe-lines">{steps.map((line, index) => <li key={index}><span className="recipe-number">{index + 1}</span><span>{line}</span></li>)}</ol>
          </Section>
        )}
        <div className="wrap">
          <Button onClick={() => { change({ cooked: recipe.cooked + 1 }); onClose(); showToast('بالعافية.', () => change({ cooked: recipe.cooked })) }}>طبختها</Button>
          {isEnabled('shopping') && ingredients.length > 0 && (
            <Button kind="ghost" onClick={() => { updateShopping((state) => ({ items: addItems(state.items, ingredients) })); showToast('أضفنا المقادير إلى التسوق.') }}>أضف المقادير للتسوق</Button>
          )}
          <Button kind="ghost" aria-pressed={recipe.favorite} onClick={() => change({ favorite: !recipe.favorite })}><StarIcon size={20} active={recipe.favorite} />المفضلة</Button>
          <Button kind="ghost" onClick={onEdit}>تعديل</Button>
        </div>
      </div>
    </Sheet>
  )
}

export function Page() {
  const [data, update, ready] = useRecipes()
  const { draft, open, patch, close } = useDraft('recipes')
  const [shown, setShown] = useState(null)
  const [query, setQuery] = useState('')
  const create = () => open(emptyRecipe(data.servings))
  useToolAdd(create)
  if (!ready) return null
  const recipe = data.items.find((item) => item.id === shown)
  const recipes = visibleRecipes(data.items, query)

  return (
    <div className="tool-body stack">
      {data.items.length === 0 ? (
        <Empty title="احفظ وصفاتك هنا" text="المقادير والطريقة، وتتغير الكميات حسب عدد الأشخاص." action="وصفة جديدة" onAction={create} />
      ) : (
        <>
          <SearchField label="ابحث باسم الوصفة أو مقدار فيها" value={query} onChange={setQuery} />
          {recipes.length === 0 && <p className="muted">لا توجد وصفة بهذا الاسم.</p>}
          <div className="note-grid">
            {recipes.map((item) => (
              <button type="button" className="card note-card pressable" key={item.id} onClick={() => setShown(item.id)}>
                <span className="item-title">{item.title}</span>
                <span className="excerpt">{lines(item.ingredients).join('، ')}</span>
                <span className="note-foot">
                  <span>{countOf(item.servings, WORDS.person)}</span>
                  {item.favorite && <span role="img" aria-label="مفضلة"><StarIcon size={18} active /></span>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {recipe && !draft && (
        <RecipeSheet
          recipe={recipe}
          update={update}
          onClose={() => setShown(null)}
          onEdit={() => open({ id: recipe.id, title: recipe.title, servings: recipe.servings, ingredients: recipe.ingredients, steps: recipe.steps })}
        />
      )}
      {draft && (
        <FormSheet
          title={draft.id ? 'تعديل الوصفة' : 'وصفة جديدة'}
          draft={draft}
          canSave={Boolean(draft.title.trim())}
          onClose={close}
          onDelete={draft.id ? () => { removeWithUndo(update, 'items', draft.id, 'تم حذف الوصفة.'); setShown(null); close() } : undefined}
          onSave={() => { update((state) => ({ items: saveRecipe(state.items, draft) })); setShown(null); close() }}
        >
          <Field label="اسم الوصفة"><TextInput data-autofocus maxLength={80} value={draft.title} onChange={(event) => patch({ title: event.target.value })} /></Field>
          <div className="form-inline"><span className="form-label">لكم شخص؟</span><Stepper label="عدد الأشخاص" min={1} max={50} value={draft.servings} onChange={(servings) => patch({ servings })} /></div>
          <Field label="المقادير" hint="كل مقدار في سطر"><TextArea minRows={4} placeholder={'2 كوب أرز\n1 بصلة'} value={draft.ingredients} onChange={(event) => patch({ ingredients: event.target.value })} /></Field>
          <Field label="الطريقة" hint="كل خطوة في سطر"><TextArea minRows={4} value={draft.steps} onChange={(event) => patch({ steps: event.target.value })} /></Field>
        </FormSheet>
      )}
    </div>
  )
}

export function Settings() {
  const [data, update] = useRecipes()
  return (
    <ToolSetting label="عدد الأشخاص المعتاد" hint="للوصفات الجديدة">
      <Stepper label="عدد الأشخاص المعتاد" min={1} max={50} value={data.servings} onChange={(servings) => update({ servings })} />
    </ToolSetting>
  )
}

export function Stats() {
  const [data] = useRecipes()
  const cooked = data.items.filter((item) => item.cooked > 0).sort((a, b) => b.cooked - a.cooked)
  return (
    <div className="stack">
      <StatTiles items={[{ label: 'وصفاتك', value: data.items.length }, { label: 'المفضلة', value: data.items.filter((item) => item.favorite).length }, { label: 'مرات الطبخ', value: cooked.reduce((sum, item) => sum + item.cooked, 0) }]} />
      {cooked.length > 0 && <Section title="أكثر ما طبخت"><div className="card"><Ranks label="أكثر ما طبخت" data={cooked.slice(0, 8).map((item) => ({ key: item.id, label: item.title, value: item.cooked }))} /></div></Section>}
    </div>
  )
}

export function Home() {
  const [data, , ready] = useRecipes()
  if (!ready) return null
  const [recipe] = visibleRecipes(data.items, '')
  if (!recipe) return <p className="muted">لم تحفظ وصفة بعد.</p>
  return <div className="home-line"><span>{recipe.title}</span><span className="muted">{countOf(recipe.servings, WORDS.person)}</span></div>
}

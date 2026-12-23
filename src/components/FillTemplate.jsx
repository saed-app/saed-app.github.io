import { useDates } from '../core/dates.js'
import { usePlace } from '../core/profileContext.js'
import { useTaskHolders } from '../core/profiles.js'
import { useProjects } from '../core/projects.js'
import { distribute, isProjectsPlace, placesOf, projectOf, tasksFrom } from '../core/taskPlaces.js'
import { useDraft, useToolData } from '../core/toolData.js'
import { DATA as TASKS } from '../tools/tasks/logic.js'
import { TaskProjectField } from './ProjectField.jsx'
import { KindField } from './TaskParts.jsx'
import { ToolChoice } from './ToolSettings.jsx'
import { Button, Check, Field, FormSheet, Sheet, TextInput } from './ui.jsx'

const MODES = [{ value: 'auto', label: 'تلقائي' }, { value: 'hand', label: 'بنفسي' }]

// يملأ قالب التقنية بمهام أداة أخرى: توزيع تلقائي يعدّله المستخدم، أو يختار بنفسه.
//   spots   أجزاء القالب { value, label, rank, auto }، و rank ترتيب الجزء من 0 إلى 1 (انظر taskPlaces.js)
//   room    { [spot]: كم بقي فيه }
//   auto    false إذا كان التطبيق لا يستطيع التخمين، مثل المهام التي لا تأخذ دقيقتين
//   copies  true إذا أخذت الأداة أسماء المهام فقط
//   onFill  تستقبل [{ task, spot }] بالترتيب
export default function FillTemplate({ toolId, spots, room = {}, until, max, auto = true, copies = false, onFill }) {
  const here = usePlace(toolId)
  const holders = useTaskHolders()
  const [{ items }] = useToolData(TASKS.key, TASKS.defaults)
  const { draft, open, patch, close } = useDraft(`fill:${toolId}`)
  const { today, relativeDay } = useDates()

  const listOf = (source) => (source ? tasksFrom(items, source, here, today).slice(0, 60) : [])
  const sources = holders.filter((tool) => tool.id !== here && listOf(tool).length > 0)
  const source = sources.find((tool) => tool.id === draft?.source) ?? sources[0]
  const tasks = draft ? listOf(source) : []
  const suggest = (tool) => distribute(listOf(tool), spots, { room, until, max })
  const start = (tool, mode) => ({ source: tool?.id ?? null, mode, picks: mode === 'auto' && tool ? suggest(tool) : {} })

  const picked = tasks.filter((task) => draft.picks[task.id]).map((task) => ({ task, spot: draft.picks[task.id] }))
  const over = spots.find((spot) => room[spot.value] !== undefined && picked.filter((row) => row.spot === spot.value).length > room[spot.value])
  const pick = (id, spot) => patch({ picks: { ...draft.picks, [id]: spot || undefined } })

  return (
    <>
      <Button kind="ghost" className="fill-button" onClick={() => open(start(sources[0], auto ? 'auto' : 'hand'))}>خذ من مهامك الأخرى</Button>
      {draft && !source && (
        <Sheet title="خذ من مهامك الأخرى" onClose={close}>
          <div className="sheet-body">
            <p>لا مهام في أدواتك الأخرى الآن. اكتب مهامك هنا مباشرة، أو ارجع بعد أن تكتبها في أداة أخرى.</p>
            <Button onClick={close}>حسناً</Button>
          </div>
        </Sheet>
      )}
      {draft && source && (
        <FormSheet
          title="خذ من مهامك الأخرى"
          draft={draft}
          canSave={picked.length > 0 && !over}
          onClose={close}
          onSave={() => {
            onFill(picked)
            close()
          }}
        >
          <Field label="من أين نأخذ المهام؟" group>
            <ToolChoice label="من أين نأخذ المهام؟" options={sources.map((tool) => ({ value: tool.id, label: tool.name }))} value={source.id} onChange={(id) => patch(start(sources.find((tool) => tool.id === id), draft.mode))} />
          </Field>
          {auto && (
            <Field label="التوزيع" group hint={draft.mode === 'auto' ? 'هذا اقتراحنا، وغيّر فيه ما تشاء.' : 'اختر لكل مهمة مكانها.'}>
              <ToolChoice label="التوزيع" options={MODES} value={draft.mode} onChange={(mode) => patch(start(source, mode))} />
            </Field>
          )}
          <ul className="list">
            {tasks.map((task) => (
              <li className="item" key={task.id}>
                {spots.length === 1 && <Check checked={Boolean(draft.picks[task.id])} label={task.text} onChange={(on) => pick(task.id, on ? spots[0].value : null)} />}
                <span className="item-main">
                  <span className="item-title">{task.text}</span>
                  {task.day && <span className="item-meta">{relativeDay(task.day)}</span>}
                </span>
                {spots.length > 1 && (
                  <select className="field fill-spot" aria-label={`مكان ${task.text}`} value={draft.picks[task.id] ?? ''} onChange={(event) => pick(task.id, event.target.value)}>
                    <option value="">لا تأخذها</option>
                    {spots.map((spot) => <option key={spot.value} value={spot.value}>{spot.label}</option>)}
                  </select>
                )}
              </li>
            ))}
          </ul>
          <p className={over ? '' : 'form-hint'} role={over ? 'alert' : undefined}>
            {over ? `اخترت أكثر مما يتسع له «${over.label}».` : copies ? 'نأخذ أسماءها فقط، وتبقى في مكانها.' : 'تبقى في أداتها أيضاً، وما تنجزه هنا يُنجز هناك.'}
          </p>
        </FormSheet>
      )}
    </>
  )
}

// الأدوات التي تظهر فيها المهمة: إضافة أداة تشاركها، وإلغاء هذه ينقلها
function WhereField({ value, onChange }) {
  const holders = useTaskHolders()
  const { projects } = useProjects()
  // من عنده مشاريع يختارها من خانة «المشروع»
  const options = projects.length ? holders.filter((place) => !isProjectsPlace(place.id)) : holders
  if (holders.length < 2 || options.length === 0) return null
  return (
    <Field label="في أي أداة تظهر؟" group hint={value.length ? (options.length > 1 ? 'اختر أكثر من أداة لتشاركها بينها.' : undefined) : 'اختر أداة واحدة على الأقل.'}>
      <div className="tool-choice" role="group" aria-label="في أي أداة تظهر؟">
        {options.map((tool) => {
          const on = value.includes(tool.id)
          return (
            <button key={tool.id} type="button" aria-pressed={on} className={`tool-choice-option pressable${on ? ' is-selected' : ''}`} onClick={() => onChange(on ? value.filter((id) => id !== tool.id) : [...value, tool.id])}>
              {tool.name}
            </button>
          )
        })}
      </div>
    </Field>
  )
}

// مشروع المهمة، والأدوات التي تظهر فيها
export const PlaceFields = ({ draft, patch }) => (
  <>
    <TaskProjectField draft={draft} patch={patch} />
    <WhereField value={draft.where} onChange={(where) => patch({ where })} />
  </>
)

export const whereOf = (task) => Object.keys(placesOf(task))

export const taskDraft = (task) => ({ id: task.id, text: task.text, fixed: Boolean(task.fixed), repeat: task.repeat, where: whereOf(task), project: projectOf(task) })

// نافذة المهمة في التقنيات التي ليس لها نافذة خاصة: نصها، وأين تظهر، وحذفها
export function useTaskSheet(state) {
  const { draft, open, patch, close } = useDraft(`task:${state.tool}`)
  return {
    openTask: (task) => open(taskDraft(task)),
    sheet: draft && (
      <FormSheet
        title="المهمة"
        draft={draft}
        canSave={Boolean(draft.text.trim()) && draft.where.length > 0}
        onClose={close}
        onSave={() => { state.write(draft); close() }}
        onDelete={() => { state.remove(draft.id); close() }}
      >
        <Field label="المهمة">
          <TextInput maxLength={200} value={draft.text} onChange={(event) => patch({ text: event.target.value })} />
        </Field>
        <KindField draft={draft} patch={patch} />
        <PlaceFields draft={draft} patch={patch} />
      </FormSheet>
    ),
  }
}

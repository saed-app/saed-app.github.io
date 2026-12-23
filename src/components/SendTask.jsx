import { useTaskHolders } from '../core/profiles.js'
import { isIn, isProjectsPlace, isTasksPlace, placesOf, putIn, takeOut } from '../core/taskPlaces.js'
import { useProjects } from '../core/projects.js'
import { useDraft } from '../core/toolData.js'
import { ProjectSelect } from './ProjectField.jsx'
import { showToast } from './Toast.jsx'
import { ToolChoice } from './ToolSettings.jsx'
import { Button, Field, FormSheet, Sheet } from './ui.jsx'

const STAY = [{ value: true, label: 'تبقى فيها أيضاً' }, { value: false, label: 'تخرج منها' }]

// زر «أرسلها إلى أداة أخرى» في كل أدوات المهام: يشارك المهمة مع أداة أو وضع آخر، أو ينقلها إليه.
//   state   فيه tool مكان الأداة، و items مهامها، و setItems
//   onSend  يُعطى لسطر المهمة، وهو فارغ إذا لم يكن عند المستخدم مكان آخر يرسل إليه
export function useSendTask({ tool, items, setItems }) {
  const holders = useTaskHolders().filter((place) => place.id !== tool)
  const { projects } = useProjects()
  const { draft, open, patch, close } = useDraft(`send:${tool}`)
  const task = draft && items.find((item) => item.id === draft.id)
  const targets = task ? holders.filter((place) => !isIn(task, place.id)) : []
  const target = targets.length === 1 ? targets[0] : targets.find((place) => place.id === draft?.to)
  // التذكير والتكرار في «المهام» وحدها، فإذا خرجت منها توقفا
  const stops = task && !draft.stay && (task.time || task.repeat) && target && !isTasksPlace(target.id) && !Object.keys(placesOf(task)).some((place) => place !== tool && isTasksPlace(place))

  const project = target && isProjectsPlace(target.id) && projects.some((item) => item.place === target.id && item.state !== 'done')

  function send() {
    const before = task
    setItems((all) => {
      const shared = putIn(all, task.id, target.id, project && draft.project ? { spot: draft.project } : {})
      return draft.stay ? shared : takeOut(shared, task.id, tool)
    })
    close()
    showToast(draft.stay ? `تجدها الآن في «${target.name}» أيضاً.` : `انتقلت إلى «${target.name}».`, () => setItems((all) => all.map((item) => (item.id === before.id ? before : item))))
  }

  return {
    onSend: holders.length ? (item) => open({ id: item.id, to: null, project: null, stay: true }) : undefined,
    sendSheet: task && (targets.length ? (
      <FormSheet title="أرسلها إلى أداة أخرى" draft={draft} canSave={Boolean(target)} saveLabel="أرسلها" onClose={close} onSave={send}>
        <p className="item-title">{task.text}</p>
        <Field label="إلى أين؟" group>
          <ToolChoice label="إلى أين؟" options={targets.map((place) => ({ value: place.id, label: place.name }))} value={target?.id ?? null} onChange={(to) => patch({ to, project: null })} />
        </Field>
        {project && <Field label="أي مشروع؟"><ProjectSelect label="أي مشروع؟" none="أختاره لاحقاً" only={target.id} value={draft.project} onChange={(item) => patch({ project: item?.id ?? null })} /></Field>}
        <Field label="وماذا عن هذه الأداة؟" group hint={stops ? 'سيتوقف تذكيرها وتكرارها، فهما في «المهام» فقط.' : draft.stay ? 'يكفي أن تنجزها في مكان واحد.' : undefined}>
          <ToolChoice label="وماذا عن هذه الأداة؟" options={STAY} value={draft.stay} onChange={(stay) => patch({ stay })} />
        </Field>
      </FormSheet>
    ) : (
      <Sheet title="أرسلها إلى أداة أخرى" onClose={close}>
        <div className="sheet-body stack-s">
          <p>هذه المهمة في كل أدوات المهام عندك.</p>
          <Button onClick={close}>حسناً</Button>
        </div>
      </Sheet>
    )),
  }
}

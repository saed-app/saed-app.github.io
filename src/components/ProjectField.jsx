import { useInProjects, useProjects } from '../core/projects.js'
import { isProjectsPlace, projectOf } from '../core/taskPlaces.js'
import { Field } from './ui.jsx'

// قائمة المشاريع. المنتهية لا تظهر إلا إذا كانت هي المختارة. و only يحصرها في وضع واحد
export function ProjectSelect({ value, onChange, label = 'المشروع', none = 'بلا مشروع', only }) {
  const { projects } = useProjects()
  const options = projects.filter((project) => (project.state !== 'done' || project.id === value) && (!only || project.place === only))
  return (
    <select className="field project-select" aria-label={label} value={options.some((project) => project.id === value) ? value : ''} onChange={(event) => onChange(projects.find((project) => project.id === event.target.value) ?? null)}>
      <option value="">{none}</option>
      {options.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
    </select>
  )
}

// خانة «المشروع» في الملاحظات والاجتماعات والمصروفات والوقت. من ليس عنده مشروع لا يراها
export function ProjectField({ value, onChange }) {
  const { projects } = useProjects()
  if (projects.length === 0) return null
  return <Field label="المشروع"><ProjectSelect value={value} onChange={(project) => onChange(project?.id ?? null)} /></Field>
}

// وفي نافذة المهمة: مشروعها هو مكانها في أداة المشاريع، فتُحفظ مع أماكنها
export function TaskProjectField({ draft, patch }) {
  const { projects } = useProjects()
  if (projects.length === 0) return null
  const elsewhere = draft.where.filter((place) => !isProjectsPlace(place))
  return (
    <Field label="المشروع" hint={draft.where.length ? undefined : 'اختر مشروعاً، أو أداة أخرى تبقى فيها.'}>
      <ProjectSelect value={draft.project} onChange={(project) => patch({ project: project?.id ?? null, where: project ? [...elsewhere, project.place] : elsewhere })} />
    </Field>
  )
}

export function ProjectName({ id }) {
  const { nameOf } = useProjects()
  const name = nameOf(id)
  return name ? <span>{name}</span> : null
}

// اسم المشروع تحت المهمة. وداخل المشاريع لا حاجة إليه
export function ProjectMark({ task }) {
  const inside = useInProjects()
  return inside ? null : <ProjectName id={projectOf(task)} />
}

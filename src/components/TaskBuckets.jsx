import { useState } from 'react'
import { atTime, lastDays, shortWeekday, useDates, weekdayOf } from '../core/dates.js'
import { placedIn, usePlacedTasks } from '../core/placedTasks.js'
import { useToolAdd } from '../core/toolAdd.js'
import { useDraft, useToolData } from '../core/toolData.js'
import { countOf, WORDS } from '../core/words.js'
import { PlusIcon } from './Icons.jsx'
import { TaskLine, TaskTray } from './TaskParts.jsx'
import { showToast } from './Toast.jsx'
import Toggle from './Toggle.jsx'
import { ToolChoice, ToolSetting } from './ToolSettings.jsx'
import { Bars, Button, Empty, Field, FormSheet, IconAction, Ranks, Section, Stats as StatTiles, TextInput } from './ui.jsx'

// أساس الأدوات التي توزع المهام على أجزاء: مصفوفة أيزنهاور، ولوحة العمل، وخطة 1-3-5 وغيرها.
//   id        معرّف الأداة، و DATA مخزنها وفيه place و showDone
//   spots     الأجزاء: { value, label, hint, mark, tone }
//   layout    grid مربعان بجانب بعض، أو columns أعمدة، أو stack تحت بعض
//   daily     true إذا كانت الخطة ليوم واحد، وتبدأ فارغة كل يوم
//   doneSpot  الجزء الذي تنتقل إليه المهمة عند إنجازها
//   limits    (data) => { [spot]: أقصى عدد }
export function createBuckets({ id, DATA, spots, layout, daily = false, doneSpot, limits = () => ({}), empty, axis, MoreSettings }) {
  const view = { daily, doneDays: doneSpot ? 7 : 1 }

  function useBuckets() {
    const tasks = usePlacedTasks(DATA)
    const { dates, data } = tasks
    const spotOf = (task) => {
      if (!doneSpot) return task.place.spot
      if (task.doneAt) return doneSpot
      return task.place.spot === doneSpot ? spots[0].value : task.place.spot
    }
    const placed = tasks.ready ? placedIn(tasks, view) : []
    const inSpot = (spot) => placed.filter((task) => spotOf(task) === spot)
    const max = limits(data)
    // المنجزة لا تحجز مكاناً في لوحة العمل، لكنها من عدد اليوم في الخطة اليومية
    const used = (spot) => (daily ? tasks.items.filter((item) => data.place[item.id]?.day === dates.today && data.place[item.id].spot === spot).length : inSpot(spot).filter((task) => !task.doneAt).length)
    const isFull = (spot, except) => max[spot] !== undefined && used(spot) - (data.place?.[except]?.spot === spot && (!daily || data.place[except].day === dates.today) ? 1 : 0) >= max[spot]
    const unplaced = tasks.open.filter((task) => !data.place?.[task.id] || (daily && data.place[task.id].day !== dates.today))
    const leftover = daily ? unplaced.filter((task) => data.place?.[task.id]) : []

    function move(task, spot) {
      if (doneSpot && spot === doneSpot) {
        if (!task.doneAt) tasks.toggle(task)
        return
      }
      if (task.doneAt) tasks.toggle(task)
      tasks.setPlace(task.id, { spot, at: Date.now(), ...(daily ? { day: dates.today } : {}) })
    }

    return { ...tasks, placed, inSpot, spotOf, max, used, isFull, unplaced, leftover, move }
  }

  function Bucket({ spot, board, onAdd, onOpen }) {
    const [over, setOver] = useState(false)
    const list = board.inSpot(spot.value)
    const max = board.max[spot.value]
    const full = board.isFull(spot.value)
    return (
      <section
        className={`bucket${over ? ' is-over' : ''}`}
        data-tone={spot.tone}
        aria-label={spot.label}
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOver(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          const task = board.items.find((item) => item.id === event.dataTransfer.getData('text/plain'))
          if (!task) return
          if (board.isFull(spot.value, task.id)) showToast(`امتلأ «${spot.label}».`)
          else board.move(task, spot.value)
        }}
      >
        <header className="bucket-head">
          {spot.mark && <span className="bucket-mark" aria-hidden="true">{spot.mark}</span>}
          <div className="grow">
            <h2>{spot.label}</h2>
            {spot.hint && <p>{spot.hint}</p>}
          </div>
          {max !== undefined && <span className="chip"><span className="ltr-num">{board.used(spot.value)}/{max}</span></span>}
          {spot.value !== doneSpot && (
            <IconAction label={`أضف إلى ${spot.label}`} disabled={full} onClick={() => onAdd(spot.value)}>
              <PlusIcon size={20} />
            </IconAction>
          )}
        </header>
        {list.length > 0 && (
          <ul>
            {list.map((task) => (
              <TaskLine key={task.id} task={task} drag onToggle={board.toggle} onOpen={onOpen} />
            ))}
          </ul>
        )}
      </section>
    )
  }

  function Page() {
    const board = useBuckets()
    const { draft, open, patch, close } = useDraft(id)
    const first = () => spots.find((spot) => spot.value !== doneSpot && !board.isFull(spot.value))?.value ?? spots[0].value
    const create = (spot = first()) => open({ id: null, text: '', spot })
    useToolAdd(() => create())
    if (!board.ready) return null

    const choices = spots.filter((spot) => spot.value !== doneSpot || draft?.id)
    const target = spots.find((spot) => spot.value === draft?.spot)
    const full = Boolean(draft) && board.isFull(draft.spot, draft.id)
    const isPlaced = Boolean(draft?.id && board.placed.some((task) => task.id === draft.id))

    function save() {
      if (draft.id) {
        const task = board.items.find((item) => item.id === draft.id)
        if (task.text !== draft.text.trim()) board.rename(draft.id, draft.text)
        if (!isPlaced || board.spotOf({ ...task, place: board.data.place[task.id] }) !== draft.spot) board.move(task, draft.spot)
      } else board.add(draft.text, { spot: draft.spot, ...(daily ? { day: board.dates.today } : {}) }, daily ? board.dates.today : null)
      close()
    }

    function carry() {
      const count = Object.fromEntries(spots.map((spot) => [spot.value, board.used(spot.value)]))
      let moved = 0
      for (const task of board.leftover) {
        const { spot } = board.data.place[task.id]
        if (board.max[spot] !== undefined && count[spot] >= board.max[spot]) continue
        count[spot] += 1
        moved += 1
        board.setPlace(task.id, { day: board.dates.today })
      }
      showToast(moved === board.leftover.length ? 'انتقلت إلى خطة اليوم.' : 'انتقل ما تتسع له خطة اليوم.')
    }

    return (
      <div className="tool-body stack">
        {board.placed.length === 0 && <Empty {...empty} action="أضف مهمة" onAction={() => create()} />}
        {board.leftover.length > 0 && (
          <div className="notice">
            <p className="grow">بقي من خطة سابقة {countOf(board.leftover.length, WORDS.task)}.</p>
            <Button kind="ghost" onClick={carry}>انقلها إلى اليوم</Button>
          </div>
        )}
        <div className={`buckets is-${layout}`} style={{ '--count': spots.length }}>
          {axis && axis.map((name) => <span className="bucket-axis" key={name} aria-hidden="true">{name}</span>)}
          {spots.map((spot) => (
            <Bucket
              key={spot.value}
              spot={spot}
              board={board}
              onAdd={create}
              onOpen={(task) => open({ id: task.id, text: task.text, spot: board.spotOf(task) })}
            />
          ))}
        </div>
        {board.data.showTray && <TaskTray tasks={board.unplaced} startOpen={board.placed.length === 0} onPick={(task) => open({ id: task.id, text: task.text, spot: board.data.place[task.id]?.spot ?? first() })} />}

        {draft && (
          <FormSheet
            title={draft.id ? 'المهمة' : 'مهمة جديدة'}
            draft={draft}
            canSave={Boolean(draft.text.trim()) && !full}
            onClose={close}
            onSave={save}
            onDelete={draft.id ? () => { board.remove(draft.id); close() } : undefined}
          >
            <Field label="المهمة">
              <TextInput data-autofocus={draft.id ? undefined : true} placeholder="ماذا عليك؟" maxLength={200} value={draft.text} onChange={(event) => patch({ text: event.target.value })} />
            </Field>
            <Field label="مكانها" group hint={full ? 'امتلأ هذا الجزء. أنجز منه شيئاً أو اختر غيره.' : target?.hint}>
              <ToolChoice label="مكانها" options={choices} value={draft.spot} onChange={(spot) => patch({ spot })} />
            </Field>
            {isPlaced && (
              <Button kind="ghost" onClick={() => { board.setPlace(draft.id, null); close() }}>أخرجها من هنا وأبقها في مهامي</Button>
            )}
          </FormSheet>
        )}
      </div>
    )
  }

  function Settings() {
    const [data, update] = useToolData(DATA.key, DATA.defaults)
    return (
      <>
        {MoreSettings && <MoreSettings data={data} update={update} />}
        <ToolSetting label="إظهار المنجزة">
          <Toggle label="إظهار المنجزة" checked={data.showDone} onChange={(showDone) => update({ showDone })} />
        </ToolSetting>
        <ToolSetting label="إظهار «من مهامك»" hint="مهامك التي لم ترتبها هنا بعد">
          <Toggle label="إظهار «من مهامك»" checked={data.showTray} onChange={(showTray) => update({ showTray })} />
        </ToolSetting>
      </>
    )
  }

  function Stats() {
    const board = useBuckets()
    const { today } = useDates()
    if (!board.ready) return null
    const mine = board.items.filter((item) => board.data.place[item.id])
    const doneOn = (day) => mine.filter((item) => item.doneAt >= atTime(day) && item.doneAt < atTime(day) + 86400000).length
    const week = lastDays(today, 7).map((day) => ({ key: day, value: doneOn(day), label: shortWeekday(weekdayOf(day)), highlight: day === today }))
    return (
      <div className="stack">
        <StatTiles
          items={[
            { label: 'عليك الآن', value: board.placed.filter((task) => !task.doneAt).length },
            { label: 'أنجزت في 7 أيام', value: week.reduce((sum, item) => sum + item.value, 0) },
          ]}
        />
        <Section title="كيف تتوزع؟">
          <div className="card">
            <Ranks label="عدد المهام في كل جزء" data={spots.map((spot) => ({ key: spot.value, label: spot.label, value: board.inSpot(spot.value).length }))} />
          </div>
        </Section>
        <Section title="آخر 7 أيام">
          <div className="card"><Bars label="المنجزة في آخر 7 أيام" data={week} /></div>
        </Section>
      </div>
    )
  }

  function Home() {
    const board = useBuckets()
    if (!board.ready) return null
    const next = board.placed.filter((task) => !task.doneAt)
    // الأهم أولاً: بترتيب الأجزاء، إلا لوحة العمل فالجاري قبل غيره
    const order = doneSpot ? ['doing', 'todo'] : spots.map((spot) => spot.value)
    next.sort((a, b) => order.indexOf(board.spotOf(a)) - order.indexOf(board.spotOf(b)))
    if (next.length === 0) return <p className="muted">لا شيء هنا الآن.</p>
    return (
      <ul>
        {next.slice(0, 3).map((task) => (
          <TaskLine key={task.id} task={task} onToggle={board.toggle} meta={spots.find((spot) => spot.value === board.spotOf(task)).label} />
        ))}
      </ul>
    )
  }

  return { Page, Settings, Stats, Home }
}

export const bucketsData = (key, more) => ({ key: `tool:${key}`, defaults: { place: {}, showDone: true, showTray: true, ...more } })

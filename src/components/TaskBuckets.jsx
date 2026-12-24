import { num } from '../core/numerals.js'
import { useState } from 'react'
import { atTime, lastDays, shortWeekday, useDates, weekdayOf } from '../core/dates.js'
import { useHomeOnce } from '../core/homeOnce.jsx'
import { inToday, placedIn, usePlacedTasks } from '../core/placedTasks.js'
import { useToolAdd } from '../core/toolAdd.js'
import { useDraft, useToolData } from '../core/toolData.js'
import { countAfter, countOf, WORDS } from '../core/words.js'
import FillTemplate, { PlaceFields, taskDraft } from './FillTemplate.jsx'
import { PlusIcon } from './Icons.jsx'
import { useSendTask } from './SendTask.jsx'
import { DoneSection, KindField, TaskLine, TaskTray } from './TaskParts.jsx'
import { showToast } from './Toast.jsx'
import Toggle from './Toggle.jsx'
import { ToolChoice, ToolSetting } from './ToolSettings.jsx'
import { Bars, Button, Empty, Field, FormSheet, IconAction, Ranks, Section, Stats as StatTiles, TextInput } from './ui.jsx'

// أساس الأدوات التي توزع المهام على أجزاء: مصفوفة أيزنهاور، ولوحة العمل، وخطة 1-3-5 وغيرها.
//   id        معرّف الأداة، و DATA مخزنها وفيه keepDone، و showDone إذا كان فيها doneSpot
//   spots     الأجزاء: { value, label, hint, mark, tone, rank, auto }، و rank ترتيبها للتعبئة التلقائية (انظر core/taskPlaces.js)
//   layout    grid مربعان بجانب بعض، أو columns أعمدة، أو stack تحت بعض
//   daily     true إذا كانت الخطة ليوم واحد، وتبدأ فارغة كل يوم
//   doneSpot  الجزء الذي تنتقل إليه المهمة عند إنجازها
//   limits    (data) => { [spot]: أقصى عدد }
export function createBuckets({ id, DATA, spots: original, layout, daily = false, doneSpot, limits = () => ({}), empty, axis, MoreSettings }) {
  // المنجزة تختفي وتبقى في التقرير، إلا إذا كان لها جزء في الأداة نفسها مثل لوحة العمل
  const doneKey = doneSpot ? 'showDone' : 'keepDone'

  function useBuckets() {
    const tasks = usePlacedTasks(DATA)
    const { dates, data } = tasks
    // المستخدم يسمي أجزاء القالب كما يريد، والشرح الأصلي لا يناسب اسماً آخر
    const spots = original.map((spot) => { const name = data.names?.[spot.value]?.trim(); return name ? { ...spot, label: name, hint: undefined } : spot })
    const spotOf = (task) => {
      if (!doneSpot) return task.place.spot
      if (task.doneAt) return doneSpot
      return task.place.spot === doneSpot ? spots[0].value : task.place.spot
    }
    const placed = tasks.ready ? placedIn(tasks, { daily, doneDays: doneSpot ? 7 : 1, showDone: data[doneKey] }).filter((task) => task.place.spot) : []
    const inSpot = (spot) => placed.filter((task) => spotOf(task) === spot)
    const max = limits(data)
    // المنجزة لا تحجز مكاناً في لوحة العمل، لكنها من عدد اليوم في الخطة اليومية
    const planned = daily && tasks.ready ? tasks.items.filter((item) => inToday({ ...item, place: data.place[item.id] }, dates.today)) : []
    const used = (spot) => (daily ? planned : placed.filter((task) => !task.doneAt)).filter((task) => (daily ? data.place[task.id].spot : spotOf(task)) === spot).length
    const isFull = (spot, except) => max[spot] !== undefined && used(spot) - (data.place?.[except]?.spot === spot && (!daily || planned.some((task) => task.id === except)) ? 1 : 0) >= max[spot]
    // أُنجزت من خطة اليوم واختفت، لكنها من عددها
    const hidden = (spot) => (data[doneKey] ? 0 : planned.filter((task) => task.doneAt && (!spot || data.place[task.id].spot === spot)).length)
    // شاركها المستخدم من أداة أخرى، ولم يختر مكانها هنا بعد
    const arrived = tasks.open.filter((task) => !data.place[task.id].spot)
    const leftover = daily ? tasks.open.filter((task) => data.place[task.id].spot && !task.fixed && data.place[task.id].day !== dates.today) : []

    function move(task, spot) {
      if (doneSpot && spot === doneSpot) {
        if (!task.doneAt) tasks.toggle(task)
        return
      }
      if (task.doneAt) tasks.toggle(task)
      tasks.setPlace(task.of && task.doneAt ? task.of : task.id, { spot, at: Date.now(), ...(daily ? { day: dates.today } : {}) })
    }

    return { ...tasks, spots, placed, inSpot, spotOf, max, used, hidden, isFull, arrived, leftover, move }
  }

  function Bucket({ spot, board, onAdd, onOpen, onSend }) {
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
            {spot.hint && <p>{num(spot.hint)}</p>}
          </div>
          {max !== undefined && <span className="chip"><span className="ltr-num">{num(`${board.used(spot.value)}/${max}`)}</span></span>}
          {spot.value !== doneSpot && (
            <IconAction label={`أضف إلى ${spot.label}`} disabled={full} onClick={() => onAdd(spot.value)}>
              <PlusIcon size={20} />
            </IconAction>
          )}
        </header>
        {list.length > 0 && (
          <ul>
            {list.map((task) => (
              <TaskLine key={task.id} task={task} drag onToggle={board.toggle} onOpen={onOpen} onSend={onSend} />
            ))}
          </ul>
        )}
        {board.hidden(spot.value) > 0 && <p className="muted">أنجزت {countAfter(board.hidden(spot.value), WORDS.task)}</p>}
      </section>
    )
  }

  function Page() {
    const board = useBuckets()
    const { spots, tool: here } = board
    const { draft: saved, open, patch, close } = useDraft(id)
    const draft = saved && { where: [here], ...saved }
    const { onSend, sendSheet } = useSendTask(board)
    const first = () => spots.find((spot) => spot.value !== doneSpot && !board.isFull(spot.value))?.value ?? spots[0].value
    const create = (spot = first()) => open({ id: null, text: '', fixed: false, spot, where: [here] })
    useToolAdd(() => create())
    if (!board.ready) return null

    const choices = spots.filter((spot) => spot.value !== doneSpot || draft?.id)
    const target = spots.find((spot) => spot.value === draft?.spot)
    const full = Boolean(draft) && board.isFull(draft.spot, draft.id)
    const isPlaced = Boolean(draft?.id && board.placed.some((task) => task.id === draft.id))

    const today = () => (daily ? { day: board.dates.today } : {})

    function save() {
      if (draft.id) {
        const task = board.items.find((item) => item.id === draft.id)
        board.write(draft)
        if (draft.where.includes(here) && (!isPlaced || board.spotOf({ ...task, place: board.data.place[task.id] }) !== draft.spot)) board.move(task, draft.spot)
      } else board.write(draft, { spot: draft.spot, ...today() })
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
        {board.placed.length === 0 && board.hidden() === 0 && <Empty {...empty} />}
        {board.leftover.length > 0 && (
          <div className="notice">
            <p className="grow">بقي من خطة سابقة {countOf(board.leftover.length, WORDS.task)}.</p>
            <Button kind="ghost" onClick={carry}>انقلها إلى اليوم</Button>
          </div>
        )}
        <FillTemplate
          toolId={id}
          spots={spots.filter((spot) => spot.value !== doneSpot)}
          room={Object.fromEntries(Object.entries(board.max).map(([spot, max]) => [spot, Math.max(0, max - board.used(spot))]))}
          until={daily ? board.dates.today : undefined}
          onFill={(rows) => board.fill(rows.map(({ task, spot }) => [task.id, { spot, ...today() }]))}
        />
        <TaskTray title="اختر مكانها" tasks={board.arrived} startOpen onPick={(task) => open({ ...taskDraft(task), spot: first() })} />
        <div className={`buckets is-${layout}`} style={{ '--count': spots.length }}>
          {axis && axis.map((name) => <span className="bucket-axis" key={name} aria-hidden="true">{name}</span>)}
          {spots.map((spot) => (
            <Bucket
              key={spot.value}
              spot={spot}
              board={board}
              onAdd={create}
              onOpen={(task) => open({ ...taskDraft(task), spot: board.spotOf(task) })}
              onSend={onSend}
            />
          ))}
        </div>

        {draft && (
          <FormSheet
            title={draft.id ? 'المهمة' : 'مهمة جديدة'}
            draft={draft}
            canSave={Boolean(draft.text.trim()) && draft.where.length > 0 && !(full && draft.where.includes(here))}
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
            <KindField draft={draft} patch={patch} />
            <PlaceFields draft={draft} patch={patch} />
          </FormSheet>
        )}
        {sendSheet}
      </div>
    )
  }

  function Settings() {
    const [data, update] = useToolData(DATA.key, DATA.defaults)
    return (
      <>
        {MoreSettings && <MoreSettings data={data} update={update} />}
        <ToolSetting label="إظهار المنجزة" hint={doneSpot ? undefined : 'تجدها دائماً في «تقرير»'}>
          <Toggle label="إظهار المنجزة" checked={data[doneKey]} onChange={(on) => update({ [doneKey]: on })} />
        </ToolSetting>
        <ToolSetting label="أسماء الأجزاء" hint="اتركها فارغة ليبقى الاسم الأصلي" wide>
          <div className="stack-s">
            {original.map((spot) => (
              <TextInput key={spot.value} aria-label={`اسم «${spot.label}»`} placeholder={spot.label} maxLength={24} value={data.names[spot.value] ?? ''} onChange={(event) => update({ names: { ...data.names, [spot.value]: event.target.value } })} />
            ))}
          </div>
        </ToolSetting>
      </>
    )
  }

  function Stats() {
    const board = useBuckets()
    const { today } = useDates()
    if (!board.ready) return null
    const doneOn = (day) => board.items.filter((item) => item.doneAt >= atTime(day) && item.doneAt < atTime(day) + 86400000).length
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
            <Ranks label="عدد المهام في كل جزء" data={board.spots.map((spot) => ({ key: spot.value, label: spot.label, value: board.inSpot(spot.value).length }))} />
          </div>
        </Section>
        <Section title="آخر 7 أيام">
          <div className="card"><Bars label="المنجزة في آخر 7 أيام" data={week} /></div>
        </Section>
        <DoneSection items={board.items} onToggle={board.toggle} />
      </div>
    )
  }

  function Home() {
    const board = useBuckets()
    const { spots } = board
    const next = board.ready ? board.placed.filter((task) => !task.doneAt) : []
    // الأهم أولاً: بترتيب الأجزاء، إلا لوحة العمل فالجاري قبل غيره
    const order = doneSpot ? ['doing', 'todo'] : spots.map((spot) => spot.value)
    next.sort((a, b) => order.indexOf(board.spotOf(a)) - order.indexOf(board.spotOf(b)))
    const { shown } = useHomeOnce(next, 3)
    if (!board.ready) return null
    if (shown.length === 0) return <p className="muted">لا شيء هنا الآن.</p>
    return (
      <ul>
        {shown.map((task) => (
          <TaskLine key={task.id} task={task} onToggle={board.toggle} meta={spots.find((spot) => spot.value === board.spotOf(task)).label} />
        ))}
      </ul>
    )
  }

  const ranks = Object.fromEntries(original.map((spot) => [spot.value, spot.rank]))
  function useHeadline() {
    const board = useBuckets()
    const open = board.placed.filter((task) => !task.doneAt).length
    return open ? { big: countOf(open, WORDS.task), note: 'في انتظارك' } : null
  }

  return { Page, Settings, Stats, Home, useHeadline, ranks }
}

export const bucketsData = (key, more) => ({ key: `tool:${key}`, defaults: { keepDone: false, names: {}, ...more } })

import { showToast } from '../../components/Toast.jsx'
import Toggle from '../../components/Toggle.jsx'
import { ToolChoice, ToolSetting } from '../../components/ToolSettings.jsx'
import { Bars, Button, Progress, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { lastDays, shortWeekday, useDates, weekdayOf } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { useToolData } from '../../core/toolData.js'
import { countOf, formatNumber, WORDS } from '../../core/words.js'
import { DATA, EVERY, goalStreak, setCups } from './logic.js'

function useWater() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  const cups = data.days[today] ?? 0
  const set = (count) => update((state) => setCups(state, today, count))
  function drink() {
    update((state) => setCups(state, today, (state.days[today] ?? 0) + 1))
    showToast(cups + 1 === data.goal ? 'وصلت إلى هدفك اليوم.' : 'بالعافية.', () => update((state) => setCups(state, today, (state.days[today] ?? 1) - 1)))
  }
  return { data, update, ready, today, cups, set, drink }
}

const litres = (cups, size) => `${formatNumber((cups * size) / 1000)} لتر`

export function Page() {
  const { data, ready, cups, set, drink } = useWater()
  useToolAdd(drink)
  if (!ready) return null
  return (
    <div className="tool-body stack">
      <div className="card stack-s">
        <span className="big-number">{cups} من {data.goal}</span>
        <Progress label="أكواب اليوم" value={cups} max={data.goal} />
        <span className="muted">{cups >= data.goal ? `أتممت هدفك، ${litres(cups, data.cup)}` : `${litres(cups, data.cup)} حتى الآن`}</span>
      </div>
      <div className="cups">
        {Array.from({ length: Math.max(data.goal, cups) }, (_, index) => (
          <button
            key={index}
            type="button"
            className={`cup pressable${index < cups ? ' is-full' : ''}`}
            aria-label={`الكوب ${index + 1}`}
            aria-pressed={index < cups}
            onClick={() => set(index + 1 === cups ? index : index + 1)}
          >
            <svg viewBox="0 0 48 60" aria-hidden="true">
              <path d="M4 3h40l-6 54H10Z" fill="var(--surface)" />
              <path className="cup-water" d="M5.6 17h36.8L38 57H10Z" fill="var(--water)" />
              <path d="M4 3h40l-6 54H10Z" fill="none" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
      <Button onClick={drink}>شربت كوباً</Button>
    </div>
  )
}

export function Settings() {
  const { data, update } = useWater()
  return (
    <>
      <ToolSetting label="هدف اليوم">
        <Stepper label="هدف اليوم" min={1} max={20} value={data.goal} onChange={(goal) => update({ goal })} />
      </ToolSetting>
      <ToolSetting label="حجم الكوب" hint="بالمليلتر">
        <Stepper label="حجم الكوب" min={50} max={1000} step={50} value={data.cup} onChange={(cup) => update({ cup })} />
      </ToolSetting>
      <ToolSetting label="ذكّرني بالشرب" hint="وساعد مفتوح">
        <Toggle label="ذكّرني بالشرب" checked={data.remind} onChange={(remind) => update({ remind, setAt: Date.now() })} />
      </ToolSetting>
      {data.remind && (
        <ToolSetting label="وقت التذكير" wide>
          <ToolChoice label="كل كم ساعة" options={EVERY} value={data.every} onChange={(every) => update({ every, setAt: Date.now() })} />
          <div className="day-more">
            <label className="day-after">من<input type="time" className="field time-field" value={data.from} onChange={(event) => event.target.value && update({ from: event.target.value })} /></label>
            <label className="day-after">إلى<input type="time" className="field time-field" value={data.to} onChange={(event) => event.target.value && update({ to: event.target.value })} /></label>
          </div>
        </ToolSetting>
      )}
    </>
  )
}

export function Stats() {
  const { data, today } = useWater()
  const week = lastDays(today, 7)
  const total = week.reduce((sum, day) => sum + (data.days[day] ?? 0), 0)
  return (
    <div className="stack">
      <StatTiles
        items={[
          { label: 'المتوسط في اليوم', value: litres(total / 7, data.cup), hint: 'آخر 7 أيام' },
          { label: 'أيام وصلت فيها لهدفك', value: week.filter((day) => (data.days[day] ?? 0) >= data.goal).length, hint: 'من 7' },
          { label: 'أيام متتالية', value: goalStreak(data.days, data.goal, lastDays(today, 365)) },
        ]}
      />
      <Section title="آخر 7 أيام">
        <div className="card">
          <Bars label="الأكواب حسب اليوم" data={week.map((day) => ({ key: day, value: data.days[day] ?? 0, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </div>
      </Section>
    </div>
  )
}

export function Home() {
  const { data, cups, ready, drink } = useWater()
  if (!ready) return null
  return (
    <div className="stack-s">
      <Progress label="أكواب اليوم" value={cups} max={data.goal} />
      <div className="home-line">
        <span>{cups >= data.goal ? 'أتممت هدفك' : `بقي ${countOf(data.goal - cups, WORDS.cup)}`}</span>
        <Button kind="ghost" onClick={drink}>شربت كوباً</Button>
      </div>
    </div>
  )
}

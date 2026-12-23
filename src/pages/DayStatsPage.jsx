import PageHeader from '../components/PageHeader.jsx'
import { Bars, Section, Stats } from '../components/ui.jsx'
import { shortWeekday, toDay, useDates, weekdayOf } from '../core/dates.js'
import { useToolData } from '../core/toolData.js'
import { DATA, taskStats } from '../tools/tasks/logic.js'

// حصيلة اليوم: ما أُنجز من مهام كل الأدوات معاً
export default function DayStatsPage() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  const { today, weekStart } = useDates()
  if (!ready) return null
  const stats = taskStats(data.items, today, weekStart)
  const done = data.items.filter((item) => item.doneAt && toDay(new Date(item.doneAt)) === today)

  return (
    <div className="page">
      <PageHeader title="حصيلة اليوم" />
      <div className="stack">
        <Stats
          items={[
            { label: 'أنجزت اليوم', value: stats.today },
            { label: 'أنجزت هذا الأسبوع', value: stats.week.reduce((sum, item) => sum + item.value, 0) },
            { label: 'المتأخرة', value: stats.late },
          ]}
        />
        {done.length > 0 && (
          <Section title="ما أنجزته">
            <ul className="list">
              {done.map((task) => <li className="item is-done" key={task.id}><span className="item-title">{task.text}</span></li>)}
            </ul>
          </Section>
        )}
        <Section title="هذا الأسبوع">
          <Bars label="المهام المنجزة هذا الأسبوع" data={stats.week.map(({ day, value }) => ({ key: day, value, label: shortWeekday(weekdayOf(day)), highlight: day === today }))} />
        </Section>
      </div>
    </div>
  )
}

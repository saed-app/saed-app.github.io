import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, Home, Page, Settings, Stats, todayCount, useHeadline, nextDays } from './views.jsx'

function RemindersLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M12 2.6a6.6 6.6 0 0 0-6.6 6.6v4.1l-1.8 3.1a1.2 1.2 0 0 0 1 1.8h14.8a1.2 1.2 0 0 0 1-1.8l-1.8-3.1V9.2A6.6 6.6 0 0 0 12 2.6z" />
      <path className="mark" d="M9 19.7h6a3 2.4 0 0 1-6 0z" />
    </SolidSvg>
  )
}

export default {
  id: 'reminders',
  name: 'التذكيرات',
  description: 'اكتب ما تريد تذكّره ووقته.',
  details: 'اكتب ما تريد أن تتذكره ووقته، بعد أيام أو كل أسبوع أو كل شهر، وسنذكّرك به.',
  statsTitle: 'تقرير عدد التذكيرات',
  color: '#B0503F',
  family: 'clay',
  Icon: RemindersLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'تذكير جديد',
  today: true,
  wide: true,
  alerts,
  alertTimes,
  group: 'basics',
  order: 9,
}

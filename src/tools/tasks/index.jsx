import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, nextDays } from './logic.js'
import { Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function TasksLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="4" y="4" width="16" height="17.5" rx="3" />
      <rect className="mark halo" x="7.7" y="1.9" width="8.6" height="5" rx="1.9" strokeWidth="1.3" />
      <path className="cut-line" d="M8.3 14.2l2.7 2.7 4.9-5.5" strokeWidth="2.2" />
    </SolidSvg>
  )
}

export default {
  id: 'tasks',
  name: 'المهام',
  description: 'مهام اليوم والأيام القادمة.',
  details: 'اكتب ما عليك فعله، وعلّم ما أنجزته، فيبقى يومك واضحاً أمامك.',
  statsTitle: 'تقرير إنجاز المهام',
  color: '#3F6FB5',
  family: 'blue',
  Icon: TasksLine,
  data: DATA,
  shared: true,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  useHeadline,
  supportsAdd: true,
  addLabel: 'اكتب مهمة',
  today: true,
  wide: true,
  alerts,
  alertTimes,
  group: 'basics',
  order: 1,
}

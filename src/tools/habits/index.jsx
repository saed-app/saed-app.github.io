import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA } from './logic.js'
import { Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function HabitsLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M4.3 11.2a7.8 7.8 0 0 1 13.5-4.3l1.2 1.3M19.3 3.8v4.6h-4.6M19.7 12.8a7.8 7.8 0 0 1-13.5 4.3L5 15.8M4.7 20.2v-4.6h4.6" strokeWidth="2.4" />
      <circle className="mark" cx="12" cy="12" r="2.7" />
    </SolidSvg>
  )
}

export default {
  id: 'habits',
  name: 'العادات',
  description: 'تابع ما تريد المداومة عليه.',
  details: 'أضف عادة تريد الالتزام بها، وسجّل إنجازها كل يوم، وتابع استمرارك مع الوقت.',
  statsTitle: 'تقرير الالتزام بالعادات',
  color: '#2F7D4F',
  family: 'green',
  Icon: HabitsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'عادة جديدة',
  today: true,
  alerts,
  alertTimes,
  wide: true,
  group: 'basics',
  order: 4,
}

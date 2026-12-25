import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, Home, Page, Settings, Stats } from './views.jsx'

function WeeklyLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="3" y="4" width="18" height="17.5" rx="3.2" />
      <path className="ink-line" d="M8 2.7v3.6M16 2.7v3.6" strokeWidth="2.2" />
      <path className="mark-line" d="M7.8 13.8l3 3 5.5-6" strokeWidth="2.5" />
    </SolidSvg>
  )
}

export default {
  id: 'weekly',
  name: 'مراجعة الأسبوع',
  description: 'نصف ساعة ترتب أسبوعك القادم.',
  details: 'تمر على مهامك ومشاريعك، وتكتب ما سار جيداً وما تعثر، وتختار أهم ما في الأسبوع القادم.',
  statsTitle: 'تقرير المراجعات الأسبوعية',
  how: ['اختر وقتاً ثابتاً كل أسبوع', 'مرّ على القائمة', 'اكتب أهم ثلاثة أشياء للأسبوع القادم'],
  color: '#5A6B3B',
  family: 'green',
  Icon: WeeklyLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  alertTimes,
  group: 'review',
  order: 51,
}

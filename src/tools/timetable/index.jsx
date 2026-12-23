import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function TimetableLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="3" y="3.5" width="18" height="17.5" rx="3" />
      <rect className="mark" x="9" y="9.2" width="6" height="5.9" rx="0" />
      <path className="cut-line" d="M3 9.2h18M3 15.1h18M9 9.2V21M15 9.2V21" strokeWidth="1.4" />
    </SolidSvg>
  )
}

export default {
  id: 'timetable',
  name: 'جدول الأسبوع',
  description: 'ما يتكرر كل أسبوع في مكانه.',
  details: 'دوامك واجتماعاتك الثابتة وكل ما يتكرر في الأسبوع نفسه، في جدول واحد.',
  statsTitle: 'تقرير ساعات الأسبوع',
  color: '#3F7A6E',
  family: 'green',
  Icon: TimetableLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'أضف إلى الجدول',
  today: true,
  wide: true,
  group: 'time',
  order: 10,
}

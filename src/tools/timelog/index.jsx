import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, forProject, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function TimelogLine(props) {
  return (
    <SolidSvg {...props}>
      <circle className="ink" cx="10.8" cy="13.2" r="8.2" />
      <path className="cut-line" d="M10.8 8.8v4.6l3 1.9" strokeWidth="2" />
      <path className="mark-line" d="M19 2.6v5.2M16.4 5.2h5.2" strokeWidth="2.3" />
    </SolidSvg>
  )
}

export default {
  id: 'timelog',
  name: 'سجل الوقت',
  description: 'كم استغرق كل عمل؟',
  details: 'شغّل العداد باسم العمل أو العميل، وأوقفه عندما تنتهي، وستعرف أين ذهبت ساعاتك.',
  statsTitle: 'تقرير ساعات العمل',
  color: '#5C6AA6',
  family: 'indigo',
  Icon: TimelogLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  today: true,
  group: 'time',
  order: 11,
}

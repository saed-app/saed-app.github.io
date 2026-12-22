import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function TimelogLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 4.5a8 8 0 1 0 8 8M12 8v4.5l3 2M15.5 4h4.5M17.75 1.8v4.4" />
    </Svg>
  )
}

export default {
  id: 'timelog',
  name: 'سجل الوقت',
  description: 'كم أخذ منك كل عمل؟',
  details: 'شغّل العداد باسم العمل أو العميل، وأوقفه عندما تنتهي، وستعرف أين ذهبت ساعاتك.',
  color: '#5C6AA6',
  family: 'indigo',
  Icon: TimelogLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'time',
  order: 11,
}

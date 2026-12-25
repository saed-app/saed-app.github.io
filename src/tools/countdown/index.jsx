import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function CountdownLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="3" y="4" width="18" height="17.5" rx="3.2" />
      <path className="ink-line" d="M8 2.7v3.6M16 2.7v3.6" strokeWidth="2.2" />
      <path className="mark-line" d="M12 9.7v7.4M8.7 14l3.3 3.3 3.3-3.3" strokeWidth="2.3" />
    </SolidSvg>
  )
}

export default {
  id: 'countdown',
  name: 'العد التنازلي',
  description: 'كم بقي على الموعد المهم؟',
  details: 'اكتب موعد التسليم أو انتهاء العقد أو الإطلاق، وترى كم يوماً بقي عليه.',
  statsTitle: 'تقرير المواعيد المهمة',
  color: '#94476F',
  family: 'berry',
  Icon: CountdownLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف موعداً مهماً',
  today: true,
  alerts,
  alertTimes,
  wide: true,
  group: 'time',
  order: 13,
}

import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats, tick } from './views.jsx'

function TimerLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 9.5v4M9.5 2.5h5M12 2.5V6M18 6.5l1.5-1.5" />
    </Svg>
  )
}

export default {
  id: 'timer',
  name: 'المؤقت',
  description: 'عد تنازلي وساعة إيقاف.',
  details: 'مؤقت سريع ينبهك عند انتهائه، وساعة إيقاف تسجل بها كل جولة.',
  color: '#A3622E',
  family: 'clay',
  Icon: TimerLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  tick,
  group: 'time',
  order: 12,
}

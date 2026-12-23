import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats, tick } from './views.jsx'

function TimerLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="2.2" y="5.5" width="19.6" height="13" rx="3" />
      <path className="cut-line" d="M7.3 9v6M16.7 9v6" strokeWidth="2.4" />
      <circle className="mark" cx="12" cy="10.1" r="1.35" />
      <circle className="mark" cx="12" cy="13.9" r="1.35" />
    </SolidSvg>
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
  today: true,
  alerts,
  tick,
  group: 'time',
  order: 12,
}

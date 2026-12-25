import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, forProject, tick } from './logic.js'
import { Background, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function FocusLine(props) {
  return (
    <SolidSvg {...props}>
      <circle className="ink" cx="12" cy="13.6" r="8.3" />
      <rect className="ink" x="9.6" y="1.7" width="4.8" height="2.7" rx="1.1" />
      <path className="ink-line" d="M18.7 6.5l1 1" strokeWidth="2.2" />
      <path className="ink-line" d="M12 3.5v2.5" strokeWidth="2" />
      <path className="mark-line" d="M12 13.6V9.3M12 13.6l2.7 1.9" strokeWidth="2.1" />
    </SolidSvg>
  )
}

export default {
  id: 'focus',
  name: 'التركيز',
  description: 'مؤقت للتركيز مع صوت هادئ.',
  details: 'شغّل المؤقت متى تريد وأوقفه متى تنتهي، ومعه صوت مطر أو بحر في الخلفية إن أحببت.',
  statsTitle: 'تقرير دقائق التركيز',
  color: '#6B4FA0',
  family: 'indigo',
  Icon: FocusLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  Background,
  supportsAdd: true,
  today: true,
  alerts,
  alertTimes,
  tick,
  group: 'basics',
  order: 6,
}

import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, nextDays } from './logic.js'
import { Home, Page, Settings, Stats, todayCount, useHeadline } from './views.jsx'

function AppointmentsLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="3" y="4" width="18" height="17.5" rx="3.2" />
      <path className="mark" d="M4.7 9V7.7a2 2 0 0 1 2-2h10.6a2 2 0 0 1 2 2V9z" />
      <path className="ink-line" d="M8 2.7v3.6M16 2.7v3.6" strokeWidth="2.2" />
      <circle className="cut" cx="8" cy="13" r="1.2" />
      <circle className="cut" cx="12" cy="13" r="1.2" />
      <circle className="cut" cx="16" cy="13" r="1.2" />
      <circle className="cut" cx="8" cy="17.2" r="1.2" />
      <circle className="cut" cx="12" cy="17.2" r="1.2" />
    </SolidSvg>
  )
}

export default {
  id: 'appointments',
  name: 'المواعيد',
  description: 'مواعيدك القادمة مرتبة أمامك.',
  details: 'احفظ مواعيدك بتواريخها وأوقاتها، فتراها كلها في مكان واحد.',
  statsTitle: 'تقرير عدد المواعيد',
  color: '#C0623A',
  family: 'indigo',
  Icon: AppointmentsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'موعد جديد',
  today: true,
  alerts,
  alertTimes,
  wide: true,
  group: 'basics',
  order: 3,
}

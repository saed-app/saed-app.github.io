import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, Home, Page, Settings, Stats, todayCount, useHeadline, nextDays } from './views.jsx'

function ContactsLine(props) {
  return (
    <SolidSvg {...props}>
      <circle className="ink" cx="12" cy="7.6" r="4.6" />
      <path className="ink" d="M3.8 20.5c0-4 3.6-6.6 8.2-6.6s8.2 2.6 8.2 6.6a1 1 0 0 1-1 1H4.8a1 1 0 0 1-1-1z" />
      <path className="mark" d="M12 14.4l1.7 1.8-1.7 5-1.7-5z" />
    </SolidSvg>
  )
}

export default {
  id: 'contacts',
  name: 'جهات العمل',
  description: 'من تعمل معهم، ومتى تتابعهم.',
  details: 'أرقام العملاء والموردين والزملاء، وإلى أين وصلت مع كل عميل، وموعد متابعته، وآخر مرة تواصلت معه.',
  statsTitle: 'تقرير التواصل مع جهات العمل',
  color: '#7B5C3E',
  family: 'clay',
  Icon: ContactsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف شخصاً',
  today: true,
  alerts,
  alertTimes,
  wide: true,
  group: 'flow',
  order: 15,
}

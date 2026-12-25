import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA } from './logic.js'
import { Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function TimeblockLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="3" y="3" width="18" height="5" rx="1.6" />
      <rect className="mark" x="9.5" y="9.5" width="11.5" height="5" rx="1.6" />
      <rect className="ink" x="3" y="9.5" width="5" height="5" rx="1.6" />
      <rect className="ink" x="3" y="16" width="18" height="5" rx="1.6" />
    </SolidSvg>
  )
}

export default {
  id: 'timeblock',
  name: 'تقسيم اليوم',
  description: 'لكل ساعة في يومك عمل واضح.',
  details: 'توزع يومك على فترات، ولكل فترة عمل واحد، فلا يضيع الوقت بين المهام.',
  statsTitle: 'تقرير توزيع ساعات العمل',
  how: ['ابدأ بأصعب عمل في أفضل ساعاتك', 'اجمع الرسائل والمتابعة في فترة واحدة', 'اترك فراغاً لما لا تتوقعه'],
  color: '#45608F',
  family: 'blue',
  Icon: TimeblockLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'فترة جديدة',
  today: true,
  alerts,
  alertTimes,
  group: 'time',
  order: 32,
}

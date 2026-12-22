import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function TimeblockLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 4h16v16H4zM4 9.5h16M9.5 9.5V20M13 14h4" />
    </Svg>
  )
}

export default {
  id: 'timeblock',
  name: 'تقسيم اليوم',
  description: 'لكل ساعة في يومك عمل واضح.',
  details: 'توزع يومك على فترات، ولكل فترة عمل واحد، فلا يضيع الوقت بين المهام.',
  how: ['ابدأ بأصعب عمل في أفضل ساعاتك', 'اجمع الرسائل والمتابعة في فترة واحدة', 'اترك فراغاً لما لا تتوقعه'],
  color: '#45608F',
  family: 'blue',
  Icon: TimeblockLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  group: 'time',
  order: 32,
}

import { SolidSvg } from '../../components/Icons.jsx'
import { DATA } from './logic.js'
import { Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function GoalsLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="mark" d="M5.5 4.2c3-1.6 5.6-1.2 7.8-.2s4 1.2 6.2.3v9.2c-2.2.9-4 .7-6.2-.3s-4.8-1.4-7.8.2z" />
      <path className="ink-line" d="M5.5 3v18.3" strokeWidth="2.4" />
    </SolidSvg>
  )
}

export default {
  id: 'goals',
  name: 'الأهداف',
  description: 'اكتب هدفك وتابع تقدمك فيه.',
  details: 'حدد ما تريد الوصول إليه، وقسّمه إلى خطوات، وتابع تقدمك فيها.',
  statsTitle: 'تقرير التقدم في الأهداف',
  color: '#9B3D5C',
  family: 'berry',
  Icon: GoalsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'هدف جديد',
  group: 'basics',
  order: 5,
}

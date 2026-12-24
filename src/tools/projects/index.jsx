import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function ProjectsLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M8.4 7V5.6a2.1 2.1 0 0 1 2.1-2.1h3a2.1 2.1 0 0 1 2.1 2.1V7" strokeWidth="2" />
      <rect className="ink" x="2.5" y="7" width="19" height="13.5" rx="3" />
      <path className="cut-line" d="M2.5 13.3h19" strokeWidth="1.5" />
      <rect className="mark halo" x="9.9" y="11.3" width="4.2" height="4" rx="1.2" strokeWidth="1.2" />
    </SolidSvg>
  )
}

export default {
  id: 'projects',
  name: 'المشاريع',
  description: 'كل مشروع وخطوته التالية.',
  details: 'تجمع خطوات كل مشروع وملاحظاته واجتماعاته ومصروفاته ووقته في مكان واحد، وترى موعد تسليمه وتقدمه.',
  statsTitle: 'تقرير تقدم المشاريع',
  how: ['افتح مشروعاً وحدد موعده', 'اكتب خطواته بالترتيب', 'أنجز الخطوة التالية فقط', 'واختر المشروع في أدواتك الأخرى ليجتمع كل شيء في صفحته'],
  color: '#6A5237',
  family: 'clay',
  Icon: ProjectsLine,
  data: DATA,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'مشروع جديد',
  today: true,
  wide: true,
  group: 'flow',
  order: 42,
}

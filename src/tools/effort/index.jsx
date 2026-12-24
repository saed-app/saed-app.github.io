import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats, useHeadline } from './views.jsx'

function EffortLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M4 3.5V17a3 3 0 0 0 3 3h13.5" strokeWidth="2.7" />
      <path className="mark-line" d="M8.5 14.5l3.7-4.2 2.8 2.3 4-5.3" strokeWidth="2.7" />
      <circle className="mark" cx="19.2" cy="6.6" r="2" />
    </SolidSvg>
  )
}

export default {
  id: 'effort',
  name: 'الأثر والجهد',
  description: 'ابدأ بما يعطيك أكثر بجهد أقل.',
  details: 'تقارن أثر كل عمل بتعبه، فتظهر المكاسب السريعة، وما لا يستحق وقتك.',
  statsTitle: 'تقرير إنجاز المهام حسب أثرها',
  how: ['قدّر أثر العمل وجهده', 'ابدأ بالمكاسب السريعة', 'خطط للأعمال الكبيرة، وتجنب ما لا يستحق'],
  color: '#2E7391',
  family: 'blue',
  Icon: EffortLine,
  data: DATA,
  holdsTasks: { ranks },
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف مهمة وحدد أثرها',
  today: true,
  wide: true,
  group: 'priority',
  order: 26,
}

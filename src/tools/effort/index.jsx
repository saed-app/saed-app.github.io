import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function EffortLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 4v16h16M8 15l3.5-4 3 2.5L20 7M16 7h4v4" />
    </Svg>
  )
}

export default {
  id: 'effort',
  name: 'الأثر والجهد',
  description: 'ابدأ بما يعطيك أكثر بجهد أقل.',
  details: 'تقارن أثر كل عمل بتعبه، فتظهر المكاسب السريعة، وما لا يستحق وقتك.',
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
  supportsAdd: true,
  wide: true,
  group: 'priority',
  order: 26,
}

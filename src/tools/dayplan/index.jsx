import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function DayplanLine(props) {
  return (
    <Svg {...props}>
      <path d="M3 18.5h18M6 18.5a6 6 0 0 1 12 0M12 4v4M4.5 9.5l2.2 2M19.5 9.5l-2.2 2" />
    </Svg>
  )
}

export default {
  id: 'dayplan',
  name: 'بداية اليوم ونهايته',
  description: 'خطط صباحاً، وأغلق يومك مساءً.',
  details: 'في الصباح تختار أهم ما عليك، وفي المساء ترى ما أنجزته، وتنقل الباقي، وتترك الشغل خلفك.',
  how: ['رتب المتأخر، وضع نجمة على الأهم', 'ابدأ يومك', 'في آخره انقل الباقي، واكتب من أين تكمل'],
  color: '#A66A2C',
  family: 'paper',
  Icon: DayplanLine,
  data: DATA,
  holdsTasks: { ranks: { top: 0, rest: 0.2 } },
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'review',
  order: 50,
}

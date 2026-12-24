import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function DayplanLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="mark" d="M5.3 16.8a6.7 6.7 0 0 1 13.4 0z" />
      <path className="ink-line" d="M2.5 20.2h19" strokeWidth="2.6" />
      <path className="ink-line" d="M12 3.5v3M4 8.2l1.9 1.7M20 8.2l-1.9 1.7" strokeWidth="2.5" />
    </SolidSvg>
  )
}

export default {
  id: 'dayplan',
  name: 'بداية اليوم ونهايته',
  description: 'خطط صباحاً، وأغلق يومك مساءً.',
  details: 'في الصباح تختار أهم ما عليك، وفي المساء ترى ما أنجزته، وتنقل الباقي، وتترك الشغل خلفك.',
  statsTitle: 'تقرير تخطيط أيامك',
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
  useHeadline,
  supportsAdd: true,
  today: true,
  group: 'review',
  order: 50,
}

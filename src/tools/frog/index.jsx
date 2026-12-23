import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function FrogLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M10.3 9V2.8" strokeWidth="2" />
      <path className="mark" d="M11.2 2.1l5.3 2.2-5.3 2.2z" />
      <path className="ink" d="M2.6 20.9h18.8a.9.9 0 0 0 .8-1.4l-5.1-8a.9.9 0 0 0-1.5 0l-1.3 2-3.2-5.4a.9.9 0 0 0-1.5 0L1.8 19.5a.9.9 0 0 0 .8 1.4z" />
    </SolidSvg>
  )
}

export default {
  id: 'frog',
  name: 'الأصعب أولاً',
  description: 'ابدأ يومك بأثقل مهمة عليك.',
  details: 'تختار المهمة التي تؤجلها، وتنجزها قبل أي شيء، فيصبح بقية يومك أخف. اشتهرت باسم «كُل الضفدع».',
  statsTitle: 'تقرير إنجاز أصعب المهام',
  how: ['اختر مهمة واحدة تؤجلها', 'ابدأ بها قبل الرسائل والاجتماعات', 'لا تفتح غيرها حتى تنتهي'],
  color: '#4C7A34',
  family: 'green',
  Icon: FrogLine,
  data: DATA,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  today: true,
  group: 'priority',
  order: 21,
}

import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function FrogLine(props) {
  return (
    <Svg {...props}>
      <path d="M3.5 19.5 10 8l3.5 6 2-3 5 8.5zM10 8V3.5l4 1.7-4 1.6" />
    </Svg>
  )
}

export default {
  id: 'frog',
  name: 'الأصعب أولاً',
  description: 'ابدأ يومك بأثقل مهمة عليك.',
  details: 'تختار المهمة التي تؤجلها، وتنجزها قبل أي شيء، فيصبح بقية يومك أخف. اشتهرت باسم «كُل الضفدع».',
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
  group: 'priority',
  order: 21,
}

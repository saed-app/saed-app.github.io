import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ThreeLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 3.5 15 9H9zM6 14l3 5.5H3zM18 14l3 5.5h-6z" />
    </Svg>
  )
}

export default {
  id: 'three',
  name: 'ثلاث نتائج',
  description: 'نتائج اليوم والأسبوع والشهر والسنة.',
  details: 'تكتب ثلاث نتائج لكل مدة، فترى كيف يخدم يومك أسبوعك، وأسبوعك شهرك.',
  how: ['ابدأ بنتائج السنة ثم الشهر', 'اختر لليوم ما يخدم أسبوعك', 'اكتب نتيجة تتحقق، لا عملاً تقوم به'],
  color: '#7A4B9A',
  family: 'indigo',
  Icon: ThreeLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'review',
  order: 52,
}

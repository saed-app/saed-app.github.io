import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function WeeklyLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 5.5h16V20H4zM4 10h16M8 3v4M16 3v4M8.5 15l2.3 2 4.7-4" />
    </Svg>
  )
}

export default {
  id: 'weekly',
  name: 'مراجعة الأسبوع',
  description: 'نصف ساعة ترتب أسبوعك القادم.',
  details: 'تمر على مهامك ومشاريعك، وتكتب ما سار جيداً وما تعثر، وتختار أهم ما في الأسبوع القادم.',
  how: ['اختر وقتاً ثابتاً كل أسبوع', 'مرّ على القائمة', 'اكتب أهم ثلاثة أشياء للأسبوع القادم'],
  group: 'review',
  color: '#5A6B3B',
  family: 'green',
  Icon: WeeklyLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  order: 41,
}

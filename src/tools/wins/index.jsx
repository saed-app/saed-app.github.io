import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function WinsLine(props) {
  return (
    <Svg {...props}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H4c0 3 1 4.5 3.3 5M17 5.5h3c0 3-1 4.5-3.3 5M12 14v3.5M8.5 20.5h7" />
    </Svg>
  )
}

export default {
  id: 'wins',
  name: 'سجل الإنجاز',
  description: 'إنجازاتك جاهزة يوم التقييم.',
  details: 'تسجل ما أنجزته وأثره في وقته، ثم تنسخ تقريراً مرتباً عند التقييم أو طلب الترقية.',
  how: ['سجّل الإنجاز في أسبوعه', 'اكتب أثره برقم إن أمكن', 'انسخ التقرير حين تحتاجه'],
  color: '#9C7A22',
  family: 'paper',
  Icon: WinsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'review',
  order: 53,
}

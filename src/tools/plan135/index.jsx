import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function Plan135Line(props) {
  return (
    <Svg {...props}>
      <path d="M4 5.5h16M4 12h10M4 18.5h5" />
    </Svg>
  )
}

export default {
  id: 'plan135',
  name: 'خطة 1-3-5',
  description: 'مهمة كبيرة، و3 متوسطة، و5 صغيرة.',
  details: 'خطة يوم بعدد محدود من المهام، حتى تنتهي منها فعلاً. والأعداد تغيّرها من الإعدادات كما يناسبك.',
  how: ['اختر مهمة واحدة كبيرة', 'أضف ثلاثاً متوسطة وخمساً صغيرة', 'ما لم ينتهِ ينتقل إلى خطة الغد'],
  color: '#8A4F8F',
  family: 'berry',
  Icon: Plan135Line,
  data: DATA,
  holdsTasks: { ranks },
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'priority',
  order: 22,
}

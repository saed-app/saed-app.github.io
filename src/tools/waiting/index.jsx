import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function WaitingLine(props) {
  return (
    <Svg {...props}>
      <path d="M7 3.5h10M7 20.5h10M8 3.5c0 5 8 5 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 5-8 8.5s8 3.5 8 8.5" />
    </Svg>
  )
}

export default {
  id: 'waiting',
  name: 'بانتظار الرد',
  description: 'ما طلبته من غيرك لا يضيع.',
  details: 'تكتب ماذا طلبت وممن، فنذكّرك بالمتابعة في وقتها، وترى منذ متى تنتظر.',
  how: ['اكتب الطلب واسم الشخص', 'اختر يوم المتابعة', 'إذا وصل الرد فعلّم عليه'],
  color: '#8C5A2B',
  family: 'clay',
  Icon: WaitingLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  group: 'flow',
  order: 43,
}

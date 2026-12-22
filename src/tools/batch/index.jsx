import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function BatchLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 8.5 12 4l8 4.5L12 13zM4 12.5 12 17l8-4.5M4 16.5 12 21l8-4.5" />
    </Svg>
  )
}

export default {
  id: 'batch',
  name: 'دفعة واحدة',
  description: 'اجمع المهام الصغيرة وأنجزها معاً.',
  details: 'المهام القصيرة تقطع يومك إن أنجزتها متفرقة. اجمعها هنا، وأنجزها كلها في جلسة واحدة.',
  how: ['اجمع الردود والاتصالات القصيرة', 'اختر وقتاً واحداً لها', 'ابدأ الدفعة، وانتقل من واحدة إلى التي بعدها'],
  color: '#B0632A',
  family: 'clay',
  Icon: BatchLine,
  data: DATA,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'flow',
  order: 44,
}

import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function BatchLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M3.5 16.8L12 21l8.5-4.2M3.5 12.2L12 16.4l8.5-4.2" strokeWidth="2.5" />
      <path className="mark" d="M11.3 2.9a1.6 1.6 0 0 1 1.4 0l7.6 3.7a.8.8 0 0 1 0 1.4l-7.6 3.7a1.6 1.6 0 0 1-1.4 0L3.7 8a.8.8 0 0 1 0-1.4z" />
    </SolidSvg>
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
  today: true,
  group: 'flow',
  order: 44,
}

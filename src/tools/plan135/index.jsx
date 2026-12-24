import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats, useHeadline } from './views.jsx'

function Plan135Line(props) {
  return (
    <SolidSvg {...props}>
      <rect className="mark" x="3" y="3" width="18" height="6" rx="1.8" />
      <rect className="ink" x="3" y="10.6" width="5" height="5" rx="1.4" />
      <rect className="ink" x="9.5" y="10.6" width="5" height="5" rx="1.4" />
      <rect className="ink" x="16" y="10.6" width="5" height="5" rx="1.4" />
      <rect className="ink" x="3" y="17.6" width="2.6" height="3.2" rx="0.9" />
      <rect className="ink" x="6.85" y="17.6" width="2.6" height="3.2" rx="0.9" />
      <rect className="ink" x="10.7" y="17.6" width="2.6" height="3.2" rx="0.9" />
      <rect className="ink" x="14.55" y="17.6" width="2.6" height="3.2" rx="0.9" />
      <rect className="ink" x="18.4" y="17.6" width="2.6" height="3.2" rx="0.9" />
    </SolidSvg>
  )
}

export default {
  id: 'plan135',
  name: 'خطة 1-3-5',
  description: 'مهمة كبيرة، و3 متوسطة، و5 صغيرة.',
  details: 'خطة يوم بعدد محدود من المهام، حتى تنتهي منها فعلاً. والأعداد تغيّرها من الإعدادات كما يناسبك.',
  statsTitle: 'تقرير إنجاز خطة 1-3-5',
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
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف مهمة إلى خطتك',
  today: true,
  group: 'priority',
  order: 22,
}

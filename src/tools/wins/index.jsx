import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function WinsLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M6.5 5H3.4c0 3.5 1.2 5.2 3.9 5.6M17.5 5h3.1c0 3.5-1.2 5.2-3.9 5.6" strokeWidth="2" />
      <path className="ink" d="M6.5 2.8h11v7.2a5.5 5.5 0 0 1-11 0z" />
      <path className="ink-line" d="M12 15v4" strokeWidth="2.6" />
      <rect className="ink" x="7" y="18.3" width="10" height="3.2" rx="1.3" />
      <path className="mark" d="M12 5l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" />
    </SolidSvg>
  )
}

export default {
  id: 'wins',
  name: 'سجل الإنجاز',
  description: 'إنجازاتك جاهزة يوم التقييم.',
  details: 'تسجل ما أنجزته وأثره في وقته، ثم تنسخ تقريراً مرتباً عند التقييم أو طلب الترقية.',
  statsTitle: 'تقرير عدد الإنجازات',
  how: ['سجّل الإنجاز في أسبوعه', 'اكتب أثره برقم إن أمكن', 'انسخ التقرير حين تحتاجه'],
  color: '#9C7A22',
  family: 'paper',
  Icon: WinsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'سجّل إنجازاً',
  group: 'review',
  order: 53,
}

import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats, useHeadline } from './views.jsx'

function KanbanLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="15.8" y="3" width="5.2" height="18" rx="1.6" />
      <rect className="mark" x="9.4" y="3" width="5.2" height="11.5" rx="1.6" />
      <rect className="ink" x="3" y="3" width="5.2" height="15" rx="1.6" />
    </SolidSvg>
  )
}

export default {
  id: 'kanban',
  name: 'لوحة العمل',
  description: 'تابع أين وصل كل عمل.',
  details: 'ثلاثة أعمدة تريك ما ينتظر، وما تعمل عليه، وما انتهى. وتمنعك من فتح أعمال كثيرة معاً. تُعرف باسم «كانبان».',
  statsTitle: 'تقرير إنجاز لوحة العمل',
  how: ['ضع مهامك في «للتنفيذ»', 'انقل ما بدأت به إلى «أعمل عليها»', 'أنهِ ما بدأته قبل أن تفتح غيره'],
  color: '#376F6B',
  family: 'green',
  Icon: KanbanLine,
  data: DATA,
  holdsTasks: { ranks },
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف مهمة إلى اللوحة',
  today: true,
  wide: true,
  group: 'flow',
  order: 41,
}

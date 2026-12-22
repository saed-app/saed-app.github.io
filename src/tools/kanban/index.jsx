import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function KanbanLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 4h4.5v16H4zM9.8 4h4.5v10H9.8zM15.6 4H20v7h-4.4z" />
    </Svg>
  )
}

export default {
  id: 'kanban',
  name: 'لوحة العمل',
  description: 'شغلك يتحرك من عمود إلى عمود.',
  details: 'ثلاثة أعمدة تريك ما ينتظر، وما تعمل عليه، وما انتهى. وتمنعك من فتح أعمال كثيرة معاً. تُعرف باسم «كانبان».',
  how: ['ضع مهامك في «للتنفيذ»', 'انقل ما بدأت به إلى «أعمل عليها»', 'أنهِ ما بدأته قبل أن تفتح غيره'],
  group: 'flow',
  color: '#376F6B',
  family: 'green',
  Icon: KanbanLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  order: 31,
}

import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ChecklistsLine(props) {
  return (
    <Svg {...props}>
      <path d="M9 4.5H5.5v16h13v-16H15M9 3h6v3.5H9zM8.5 13.5l2.3 2.3 4.7-4.8" />
    </Svg>
  )
}

export default {
  id: 'checklists',
  name: 'الإجراءات',
  description: 'خطوات العمل المتكرر دون نسيان.',
  details: 'تكتب خطوات العمل الذي تكرره مرة واحدة، ثم تتبعها كل مرة وتعيدها من البداية.',
  how: ['اكتب الخطوات كما تنفذها فعلاً', 'علّم كل خطوة وأنت تعمل', 'عدّلها كلما اكتشفت نقصاً'],
  group: 'flow',
  color: '#4B7560',
  family: 'green',
  Icon: ChecklistsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  order: 35,
}

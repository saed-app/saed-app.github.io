import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ChecklistsLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="4" y="2.5" width="16" height="19" rx="3" />
      <path className="mark-line" d="M14.2 8.1l1.3 1.3 2.1-2.5M14.2 14.9l1.3 1.3 2.1-2.5" strokeWidth="1.9" />
      <path className="cut-line" d="M7 8.3h4.3M7 15.1h4.3" strokeWidth="1.9" />
    </SolidSvg>
  )
}

export default {
  id: 'checklists',
  name: 'الإجراءات',
  description: 'خطوات العمل المتكرر دون نسيان.',
  details: 'تكتب خطوات العمل الذي تكرره مرة واحدة، ثم تتبعها كل مرة وتعيدها من البداية.',
  statsTitle: 'تقرير إكمال الإجراءات',
  how: ['اكتب الخطوات كما تنفذها فعلاً', 'علّم كل خطوة وأنت تعمل', 'عدّلها كلما اكتشفت نقصاً'],
  color: '#4B7560',
  family: 'green',
  Icon: ChecklistsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'إجراء جديد',
  today: true,
  group: 'flow',
  order: 45,
}

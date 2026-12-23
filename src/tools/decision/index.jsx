import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function DecisionLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M12 3.5v16.5M7.5 20.5h9M5 6.3h14" strokeWidth="2.4" />
      <path className="ink-line" d="M5 6.3L2.8 13M5 6.3L7.2 13M19 6.3L16.8 13M19 6.3l2.2 6.7" strokeWidth="1.4" />
      <path className="ink" d="M1.5 12.7h7a3.5 3.5 0 0 1-7 0z" />
      <path className="mark" d="M15.5 12.7h7a3.5 3.5 0 0 1-7 0z" />
    </SolidSvg>
  )
}

export default {
  id: 'decision',
  name: 'مصفوفة القرار',
  description: 'قارن بين خياراتك بالأرقام.',
  details: 'تكتب الخيارات وما يهمك فيها ووزن كل معيار، ثم تقيّم، فيظهر الأقرب إلى ما تريد.',
  statsTitle: 'تقرير القرارات المحسومة',
  how: ['اكتب الخيارات', 'اكتب ما يهمك وأهميته', 'قيّم كل خيار، ثم اختر واكتب السبب'],
  color: '#38707F',
  family: 'blue',
  Icon: DecisionLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'قرار جديد',
  group: 'think',
  order: 60,
}

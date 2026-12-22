import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function DecisionLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z" />
    </Svg>
  )
}

export default {
  id: 'decision',
  name: 'مصفوفة القرار',
  description: 'قارن بين خياراتك بالأرقام.',
  details: 'تكتب الخيارات وما يهمك فيها ووزن كل معيار، ثم تقيّم، فيظهر الأقرب إلى ما تريد.',
  how: ['اكتب الخيارات', 'اكتب ما يهمك وأهميته', 'قيّم كل خيار، ثم اختر واكتب السبب'],
  group: 'think',
  color: '#38707F',
  family: 'blue',
  Icon: DecisionLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  order: 50,
}

import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ProjectsLine(props) {
  return (
    <Svg {...props}>
      <path d="M3.5 6.5h6l2 2.5h9V19h-17zM8 14h8" />
    </Svg>
  )
}

export default {
  id: 'projects',
  name: 'المشاريع',
  description: 'كل مشروع وخطوته التالية.',
  details: 'تجمع خطوات كل مشروع في مكان واحد، وترى موعد تسليمه وتقدمه والخطوة التي بعدها.',
  how: ['افتح مشروعاً وحدد موعده', 'اكتب خطواته بالترتيب', 'أنجز الخطوة التالية فقط'],
  color: '#6A5237',
  family: 'clay',
  Icon: ProjectsLine,
  data: DATA,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  group: 'flow',
  order: 42,
}

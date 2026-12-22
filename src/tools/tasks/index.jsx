import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function TasksLine(props) {
  return (
    <Svg {...props}>
      <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
    </Svg>
  )
}

export default {
  id: 'tasks',
  name: 'المهام',
  description: 'ما عليك اليوم، في مكان واحد.',
  details: 'اكتب ما عليك فعله، وعلّم ما أنجزته، فيبقى يومك واضحاً أمامك.',
  color: '#3F6FB5',
  family: 'blue',
  Icon: TasksLine,
  data: DATA,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  wide: true,
  group: 'basics',
  order: 1,
}

import { Svg } from '../../components/Icons.jsx'
import { DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function ExpensesLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3M4 7.5V17a2.5 2.5 0 0 0 2.5 2.5H20V8H6.5A2.5 2.5 0 0 1 4 7.5zM16 13.7h.01" />
    </Svg>
  )
}

export default {
  id: 'expenses',
  name: 'المصروفات',
  description: 'اعرف أين يذهب مالك.',
  details: 'سجّل ما تصرفه أولاً بأول، وشاهد أين يذهب مالك كل شهر.',
  color: '#A8552F',
  family: 'clay',
  Icon: ExpensesLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'basics',
  order: 7,
}

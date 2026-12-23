import { SolidSvg } from '../../components/Icons.jsx'
import { DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function ExpensesLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="mark" d="M5 5.7L15.6 2.9a1.9 1.9 0 0 1 2.4 1.8v1z" />
      <rect className="ink" x="2.6" y="6.7" width="18.8" height="13.8" rx="3" />
      <path className="cut" d="M21.4 11.2h-4.7a2.4 2.4 0 0 0 0 4.8h4.7z" />
      <circle className="ink" cx="17" cy="13.6" r="1.15" />
    </SolidSvg>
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
  addLabel: 'أضف مصروفاً',
  group: 'basics',
  order: 7,
}

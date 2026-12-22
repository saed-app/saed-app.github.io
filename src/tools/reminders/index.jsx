import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function RemindersLine(props) {
  return (
    <Svg {...props}>
      <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10 21h4M12 5V3" />
    </Svg>
  )
}

export default {
  id: 'reminders',
  name: 'التذكيرات',
  description: 'ذكّرني بكذا في وقت كذا.',
  details: 'اكتب ما تريد أن تتذكره ووقته، بعد أيام أو كل أسبوع أو كل شهر، وسنذكّرك به.',
  color: '#B0503F',
  family: 'clay',
  Icon: RemindersLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  group: 'basics',
  order: 9,
}

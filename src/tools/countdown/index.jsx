import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function CountdownLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 6h16v14H4zM8 3.5V8M16 3.5V8M4 10.5h16M12 13v4M10 15.2l2 2 2-2" />
    </Svg>
  )
}

export default {
  id: 'countdown',
  name: 'العد التنازلي',
  description: 'كم بقي على الموعد المهم؟',
  details: 'اكتب موعد التسليم أو انتهاء العقد أو الإطلاق، وترى كم يوماً بقي عليه.',
  color: '#94476F',
  family: 'berry',
  Icon: CountdownLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  wide: true,
  group: 'time',
  order: 13,
}

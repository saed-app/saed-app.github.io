import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function TimetableLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 5h16v14.5H4zM4 9.5h16M9.3 5v14.5M14.7 5v14.5M4 14.5h16" />
    </Svg>
  )
}

export default {
  id: 'timetable',
  name: 'جدول الأسبوع',
  description: 'ما يتكرر كل أسبوع في مكانه.',
  details: 'دوامك واجتماعاتك الثابتة وكل ما يتكرر في الأسبوع نفسه، في جدول واحد.',
  color: '#3F7A6E',
  family: 'green',
  Icon: TimetableLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  group: 'time',
  order: 10,
}

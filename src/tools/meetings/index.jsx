import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function MeetingsLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 5h16v11h-8l-4.5 4V16H4zM8 9h8M8 12h5" />
    </Svg>
  )
}

export default {
  id: 'meetings',
  name: 'الاجتماعات',
  description: 'قبله وأثناءه وما اتفقتم عليه.',
  details: 'تكتب ما تريده من الاجتماع، وقراراته، ومن سيفعل ماذا، ثم ترسل الملخص للحضور.',
  how: ['اكتب قبله ماذا تريد أن تخرج به', 'سجّل القرارات والمطلوب', 'حوّل ما عليك إلى مهام، وأرسل الملخص'],
  group: 'flow',
  color: '#50608A',
  family: 'indigo',
  Icon: MeetingsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  order: 36,
}

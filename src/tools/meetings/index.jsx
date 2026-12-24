import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, forProject, Home, Page, Settings, Stats, todayCount, useHeadline, nextDays } from './views.jsx'

function MeetingsLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M5 2.8h10.5a3 3 0 0 1 3 3v4.7a3 3 0 0 1-3 3H9.3l-3.5 3a.6.6 0 0 1-1-.5v-2.5A3 3 0 0 1 2 10.5V5.8a3 3 0 0 1 3-3z" />
      <path className="mark halo" d="M12.3 9.7h6.7a3 3 0 0 1 3 3v3.3a3 3 0 0 1-2 2.8v2.2a.6.6 0 0 1-1 .4L16 19h-3.7a3 3 0 0 1-3-3v-3.3a3 3 0 0 1 3-3z" strokeWidth="1.5" />
    </SolidSvg>
  )
}

export default {
  id: 'meetings',
  name: 'الاجتماعات',
  description: 'جدول الاجتماع وملاحظاته وما اتفقتم عليه.',
  details: 'تكتب ما تريده من الاجتماع، وقراراته، ومن سيفعل ماذا، ثم ترسل الملخص للحضور.',
  statsTitle: 'تقرير نتائج الاجتماعات',
  how: ['اكتب قبله ماذا تريد أن تخرج به', 'سجّل القرارات والمطلوب', 'حوّل ما عليك إلى مهام، وأرسل الملخص'],
  color: '#50608A',
  family: 'indigo',
  Icon: MeetingsLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'اجتماع جديد',
  today: true,
  group: 'flow',
  order: 46,
}

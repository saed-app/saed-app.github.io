import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, forProject, tick } from './logic.js'
import { Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function PomodoroLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M12 6.9c-5.2-1.6-9 1.5-9 6.6 0 4.8 4 8 9 8s9-3.2 9-8c0-5.1-3.8-8.2-9-6.6z" />
      <path className="mark halo" d="M12 8.6c-2 0-3.9-1-4.9-3 1.4-.5 2.7-.4 3.9.2.1-1.5.8-2.8 2.3-3.5.4 1.2.3 2.3-.1 3.3 1.2-.5 2.5-.4 3.7.1-1 1.9-2.9 2.9-4.9 2.9z" strokeWidth="1" />
    </SolidSvg>
  )
}

export default {
  id: 'pomodoro',
  name: 'بومودورو',
  description: 'اعمل فترة، ثم ارتح، ثم كرر.',
  details: 'تقسم عملك إلى فترات قصيرة بينها راحة، وبعد عدة دورات تأخذ راحة أطول. ابتكرها فرانشيسكو تشيريلو.',
  statsTitle: 'تقرير جلسات بومودورو',
  how: ['اختر مهمة واحدة', 'اعمل حتى ينتهي الوقت، والمعتاد 25 دقيقة', 'ارتح 5 دقائق ثم ابدأ الدورة التالية'],
  color: '#B5483F',
  family: 'berry',
  Icon: PomodoroLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  today: true,
  alerts,
  alertTimes,
  tick,
  group: 'time',
  order: 30,
}

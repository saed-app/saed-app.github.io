import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, tick } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function PomodoroLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 7c-5 0-8 2.6-8 6.8C4 18 7.4 21 12 21s8-3 8-7.2C20 9.6 17 7 12 7zM12 7c0-2 .8-3.4 2.6-4M8.5 5.2 12 7l3.8-1.2" />
    </Svg>
  )
}

export default {
  id: 'pomodoro',
  name: 'بومودورو',
  description: 'اعمل فترة، ثم ارتح، ثم كرر.',
  details: 'تقسم عملك إلى فترات قصيرة بينها راحة، وبعد عدة دورات تأخذ راحة أطول. ابتكرها فرانشيسكو تشيريلو.',
  how: ['اختر مهمة واحدة', 'اعمل حتى ينتهي الوقت، والمعتاد 25 دقيقة', 'ارتح 5 دقائق ثم ابدأ الدورة التالية'],
  group: 'time',
  color: '#B5483F',
  family: 'berry',
  Icon: PomodoroLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  tick,
  order: 20,
}

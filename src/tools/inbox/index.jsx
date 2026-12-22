import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function InboxLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 13.5 6.5 5h11L20 13.5V19H4zM4 13.5h4.5l1.5 2.5h4l1.5-2.5H20" />
    </Svg>
  )
}

export default {
  id: 'inbox',
  name: 'صندوق الوارد',
  description: 'أفرغ ما في رأسك، ثم افرزه.',
  details: 'تكتب كل ما يشغلك دون ترتيب، ثم تقرر في كل واحد: تنجزه، أو تحدد موعده، أو تكلف به غيرك، أو تحذفه. من طريقة «إنجاز المهام» لديفيد ألن.',
  how: ['اكتب كل ما يخطر ببالك فوراً', 'افرزه مرة في اليوم', 'ما يأخذ أقل من دقيقتين أنجزه في وقته'],
  color: '#3E6E9E',
  family: 'blue',
  Icon: InboxLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'flow',
  order: 40,
}

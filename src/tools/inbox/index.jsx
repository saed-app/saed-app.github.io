import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function InboxLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M5.9 4h12.2a2 2 0 0 1 1.9 1.4L22 13v5a2.8 2.8 0 0 1-2.8 2.8H4.8A2.8 2.8 0 0 1 2 18v-5l2-7.6A2 2 0 0 1 5.9 4z" />
      <path className="cut-line" d="M2 13.6h5.6l1.5 2.7h5.8l1.5-2.7H22" strokeWidth="1.7" />
      <path className="mark-line" d="M12 6.2v5M9.6 9.1l2.4 2.3 2.4-2.3" strokeWidth="2" />
    </SolidSvg>
  )
}

export default {
  id: 'inbox',
  name: 'صندوق الوارد',
  description: 'أفرغ ما في رأسك، ثم افرزه.',
  details: 'تكتب كل ما يشغلك دون ترتيب، ثم تقرر في كل واحد: تنجزه، أو تحدد موعده، أو تكلف به غيرك، أو تحذفه. من طريقة «إنجاز المهام» لديفيد ألن.',
  statsTitle: 'تقرير فرز الوارد',
  how: ['اكتب كل ما يخطر ببالك فوراً', 'افرزه مرة في اليوم', 'ما يأخذ أقل من دقيقتين أنجزه في وقته'],
  color: '#3E6E9E',
  family: 'blue',
  Icon: InboxLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  group: 'flow',
  order: 40,
}

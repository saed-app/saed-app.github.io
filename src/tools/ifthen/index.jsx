import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function IfthenLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 12h6M10 12l5-6h5M10 12l5 6h5M17.5 3.5 20 6l-2.5 2.5M17.5 15.5 20 18l-2.5 2.5" />
    </Svg>
  )
}

export default {
  id: 'ifthen',
  name: 'إذا حدث كذا',
  description: 'جهّز ردك على العائق قبل أن يأتي.',
  details: 'تربط موقفاً محدداً بتصرف محدد: إذا حدث كذا، فسوف أفعل كذا. وجدت أبحاث كثيرة أنها تساعد على تحقيق الأهداف.',
  how: ['فكر في أقرب عائق', 'اكتب تصرفاً واحداً تقدر عليه', 'طبّقه حين يحدث، وعلّم عليه'],
  color: '#6B5A94',
  family: 'indigo',
  Icon: IfthenLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'think',
  order: 62,
}

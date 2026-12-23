import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function IfthenLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M21 12h-5.5l-4-5.5H8.5" strokeWidth="2.6" />
      <path className="mark-line" d="M15.2 12.4l-3.7 5.1H8.5" strokeWidth="2.6" />
      <path className="ink" d="M8.5 2.9L3 6.5l5.5 3.6z" />
      <path className="mark" d="M8.5 13.9L3 17.5l5.5 3.6z" />
    </SolidSvg>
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
  addLabel: 'خطة جديدة',
  group: 'think',
  order: 62,
}

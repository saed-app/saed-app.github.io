import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function FlowtimeLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M3 6.5c3-2.8 6-2.8 9 0s6 2.8 9 0" strokeWidth="2.9" />
      <path className="mark-line" d="M3 12.3c3-2.8 6-2.8 9 0s6 2.8 9 0" strokeWidth="2.9" />
      <path className="ink-line" d="M3 18.1c3-2.8 6-2.8 9 0s6 2.8 9 0" strokeWidth="2.9" />
    </SolidSvg>
  )
}

export default {
  id: 'flowtime',
  name: 'التدفق',
  description: 'اعمل ما دمت مركزاً، وارتح بقدر عملك.',
  details: 'بديل لمن تقطع عليه المنبهات تركيزه. لا وقت محدد للعمل، وكلما طال عملك طالت راحتك.',
  how: ['ابدأ ولا تنظر إلى الساعة', 'توقف حين يضعف تركيزك', 'خذ الراحة التي يقترحها عليك'],
  color: '#3C7F8C',
  family: 'blue',
  Icon: FlowtimeLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  today: true,
  alerts,
  group: 'time',
  order: 31,
}

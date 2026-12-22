import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function FlowtimeLine(props) {
  return (
    <Svg {...props}>
      <path d="M3 8c3-3 6-3 9 0s6 3 9 0M3 14c3-3 6-3 9 0s6 3 9 0M3 20c3-3 6-3 9 0s6 3 9 0" />
    </Svg>
  )
}

export default {
  id: 'flowtime',
  name: 'التدفق',
  description: 'اعمل حتى تتعب، وراحتك على قدر عملك.',
  details: 'بديل لمن تقطع عليه المنبهات تركيزه. لا وقت محدد للعمل، وكلما طال عملك طالت راحتك.',
  how: ['ابدأ ولا تنظر إلى الساعة', 'توقف حين يضعف تركيزك', 'خذ الراحة التي يقترحها عليك'],
  group: 'time',
  color: '#3C7F8C',
  family: 'blue',
  Icon: FlowtimeLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  order: 21,
}

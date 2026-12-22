import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function PrimeLine(props) {
  return (
    <Svg {...props}>
      <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" />
    </Svg>
  )
}

export default {
  id: 'prime',
  name: 'ساعات نشاطك',
  description: 'اعرف متى تكون في أفضل حالاتك.',
  details: 'تسجل نشاطك خلال اليوم، وبعد أيام تعرف الساعات التي تستحق أصعب عملك.',
  how: ['سجّل نشاطك عدة مرات في اليوم', 'استمر أياماً قليلة، والأدق ثلاثة أسابيع', 'ضع أصعب عملك في أفضل ساعاتك'],
  group: 'time',
  color: '#A8762B',
  family: 'paper',
  Icon: PrimeLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  order: 23,
}

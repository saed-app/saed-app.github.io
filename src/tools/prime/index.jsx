import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, DATA, Home, Page, Settings, Stats } from './views.jsx'

function PrimeLine(props) {
  return (
    <SolidSvg {...props}>
      <circle className="ink" cx="12" cy="12" r="9.5" />
      <path className="mark" d="M13.2 5.2l-6 7.9h4.2l-.8 5.9 6.2-8.1h-4.3z" />
    </SolidSvg>
  )
}

export default {
  id: 'prime',
  name: 'ساعات نشاطك',
  description: 'اعرف متى تكون في أفضل حالاتك.',
  details: 'تسجل نشاطك خلال اليوم، وبعد أيام تعرف الساعات التي تستحق أصعب عملك.',
  how: ['سجّل نشاطك عدة مرات في اليوم', 'استمر أياماً قليلة، والأدق ثلاثة أسابيع', 'ضع أصعب عملك في أفضل ساعاتك'],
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
  group: 'time',
  order: 33,
}

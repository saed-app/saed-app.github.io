import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function AppointmentsLine(props) {
  return (
    <Svg {...props}>
      <path d="M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5zM8 3v4M16 3v4M4 10h16" />
    </Svg>
  )
}

export default {
  id: 'appointments',
  name: 'المواعيد',
  description: 'مواعيدك أمامك فلا تفوتك.',
  details: 'احفظ مواعيدك بتواريخها وأوقاتها، فتراها كلها في مكان واحد.',
  group: 'basics',
  color: '#C0623A',
  family: 'indigo',
  Icon: AppointmentsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  alerts,
  wide: true,
  order: 3,
}

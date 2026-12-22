import { Svg } from '../../components/Icons.jsx'
import { alerts, DATA, tick } from './logic.js'
import { Background, Home, Page, Settings, Stats } from './views.jsx'

function FocusLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 9v4.5l3 2M9.5 2.5h5M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z" />
    </Svg>
  )
}

export default {
  id: 'focus',
  name: 'التركيز',
  description: 'وقت بلا مقاطعات لما يهمك.',
  details: 'شغّل المؤقت متى تريد وأوقفه متى تنتهي، ومعه صوت مطر أو بحر في الخلفية إن أحببت.',
  color: '#6B4FA0',
  family: 'indigo',
  Icon: FocusLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  Background,
  supportsAdd: true,
  alerts,
  tick,
  group: 'basics',
  order: 6,
}

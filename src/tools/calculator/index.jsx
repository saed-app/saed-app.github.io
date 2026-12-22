import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function CalculatorLine(props) {
  return (
    <Svg {...props}>
      <path d="M5.5 3h13v18h-13zM8.5 6.5h7v3h-7zM8.6 13h.1M12 13h.1M15.4 13h.1M8.6 17h.1M12 17h.1M15.4 17h.1" />
    </Svg>
  )
}

export default {
  id: 'calculator',
  name: 'الحاسبة',
  description: 'حساب سريع مع الضريبة والنسبة.',
  details: 'حاسبة تحفظ عملياتك السابقة، وتضيف ضريبة القيمة المضافة أو تستخرجها بضغطة.',
  color: '#56687A',
  family: 'blue',
  Icon: CalculatorLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  group: 'basics',
  order: 14,
}

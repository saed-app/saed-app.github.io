import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function CalculatorLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="4.5" y="2.5" width="15" height="19" rx="3" />
      <rect className="mark" x="7.4" y="5.4" width="9.2" height="4.2" rx="1.1" />
      <circle className="cut" cx="8.5" cy="13.5" r="1.2" />
      <circle className="cut" cx="8.5" cy="17.4" r="1.2" />
      <circle className="cut" cx="12" cy="13.5" r="1.2" />
      <circle className="cut" cx="12" cy="17.4" r="1.2" />
      <circle className="cut" cx="15.5" cy="13.5" r="1.2" />
      <circle className="cut" cx="15.5" cy="17.4" r="1.2" />
    </SolidSvg>
  )
}

export default {
  id: 'calculator',
  name: 'الحاسبة',
  description: 'حساب سريع مع الضريبة والنسبة.',
  details: 'حاسبة تحفظ عملياتك السابقة، وتضيف ضريبة القيمة المضافة أو تستخرجها بضغطة.',
  statsTitle: 'تقرير عمليات الحاسبة',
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

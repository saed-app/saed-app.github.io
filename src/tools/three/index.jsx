import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ThreeLine(props) {
  return (
    <SolidSvg {...props}>
      <circle className="mark" cx="12" cy="7" r="4.5" />
      <circle className="ink" cx="6.5" cy="16.8" r="4.5" />
      <circle className="ink" cx="17.5" cy="16.8" r="4.5" />
    </SolidSvg>
  )
}

export default {
  id: 'three',
  name: 'ثلاث نتائج',
  description: 'نتائج اليوم والأسبوع والشهر والسنة.',
  details: 'تكتب ثلاث نتائج لكل مدة، فترى كيف يخدم يومك أسبوعك، وأسبوعك شهرك.',
  how: ['ابدأ بنتائج السنة ثم الشهر', 'اختر لليوم ما يخدم أسبوعك', 'اكتب نتيجة تتحقق، لا عملاً تقوم به'],
  color: '#7A4B9A',
  family: 'indigo',
  Icon: ThreeLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'اكتب نتيجة',
  today: true,
  group: 'review',
  order: 52,
}

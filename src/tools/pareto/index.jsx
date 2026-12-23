import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ParetoLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M10.2 4.1a.8.8 0 0 1 .9.8v7a1 1 0 0 0 1 1h7a.8.8 0 0 1 .8.9A9 9 0 1 1 10.2 4.1z" />
      <path className="mark" d="M13.5 2.8a.8.8 0 0 1 .9-.8 8.6 8.6 0 0 1 7.6 7.6.8.8 0 0 1-.8.9h-6.9a.8.8 0 0 1-.8-.8z" />
    </SolidSvg>
  )
}

export default {
  id: 'pareto',
  name: 'قاعدة 80/20',
  description: 'اعرف المهام القليلة الأكبر أثراً.',
  details: 'تكتب العملاء أو الأسباب أو المنتجات بأرقامها، فتظهر لك البنود القليلة الأكبر أثراً. تُعرف بقاعدة باريتو.',
  statsTitle: 'تقرير البنود الأكبر أثراً',
  how: ['حدد ما تقيسه: دخل، أو وقت، أو أخطاء', 'اكتب كل بند ورقمه', 'ركّز على البنود التي في الأعلى'],
  color: '#A34C62',
  family: 'berry',
  Icon: ParetoLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'أضف رقماً',
  group: 'priority',
  order: 27,
}

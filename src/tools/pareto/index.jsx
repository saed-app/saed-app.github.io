import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ParetoLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12zM15.5 3.8a8.5 8.5 0 0 1 4.7 4.7h-4.7z" />
    </Svg>
  )
}

export default {
  id: 'pareto',
  name: 'قاعدة 80/20',
  description: 'اعرف القليل الذي يصنع أغلب النتيجة.',
  details: 'تكتب العملاء أو الأسباب أو المنتجات بأرقامها، فيظهر لك القليل الذي يصنع أغلب النتيجة. تُعرف بقاعدة باريتو.',
  how: ['حدد ما تقيسه: دخل، أو وقت، أو أخطاء', 'اكتب كل بند ورقمه', 'ركّز على البنود التي في الأعلى'],
  group: 'priority',
  color: '#A34C62',
  family: 'berry',
  Icon: ParetoLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  order: 17,
}

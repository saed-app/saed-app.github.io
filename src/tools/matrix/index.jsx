import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats, useHeadline } from './views.jsx'

function MatrixLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="mark" x="12.7" y="3" width="8.3" height="8.3" rx="2" />
      <rect className="ink" x="3" y="3" width="8.3" height="8.3" rx="2" />
      <rect className="ink" x="3" y="12.7" width="8.3" height="8.3" rx="2" />
      <rect className="ink" x="12.7" y="12.7" width="8.3" height="8.3" rx="2" />
    </SolidSvg>
  )
}

export default {
  id: 'matrix',
  name: 'مصفوفة أيزنهاور',
  description: 'المهم والعاجل، كل في مربعه.',
  details: 'أربعة مربعات تفرق بين المهم والعاجل، وتُنسب إلى الرئيس الأمريكي أيزنهاور.',
  statsTitle: 'تقرير إنجاز مهام المصفوفة',
  how: ['ضع كل مهمة في مربعها', 'أنجز المهم العاجل، وحدد موعداً للمهم غير العاجل', 'كلّف غيرك بالعاجل غير المهم، واترك الباقي'],
  color: '#2F6B5E',
  family: 'green',
  Icon: MatrixLine,
  data: DATA,
  holdsTasks: { ranks },
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف مهمة إلى المصفوفة',
  today: true,
  wide: true,
  group: 'priority',
  order: 20,
}

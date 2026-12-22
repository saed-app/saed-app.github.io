import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function MatrixLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 4h16v16H4zM12 4v16M4 12h16" />
    </Svg>
  )
}

export default {
  id: 'matrix',
  name: 'مصفوفة أيزنهاور',
  description: 'المهم والعاجل، كل في مربعه.',
  details: 'أربعة مربعات تفرق بين المهم والعاجل، وتُنسب إلى الرئيس الأمريكي أيزنهاور.',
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
  supportsAdd: true,
  wide: true,
  group: 'priority',
  order: 20,
}

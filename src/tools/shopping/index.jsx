import { Svg } from '../../components/Icons.jsx'
import { DATA } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function ShoppingLine(props) {
  return (
    <Svg {...props}>
      <path d="M3.5 4.5h2.3l2 11h10l2-8H7M9 20h.01M17 20h.01" />
    </Svg>
  )
}

export default {
  id: 'shopping',
  name: 'التسوق',
  description: 'ما تحتاج شراءه قبل أن تخرج.',
  details: 'اكتب ما تحتاج شراءه، وعلّم ما اشتريته وأنت في السوق.',
  color: '#7A6A2F',
  family: 'clay',
  Icon: ShoppingLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  order: 12,
}

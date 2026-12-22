import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ListsLine(props) {
  return (
    <Svg {...props}>
      <path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10M4 6.5l1 1 2-2.2M4 12l1 1 2-2.2M4 17.5l1 1 2-2.2" />
    </Svg>
  )
}

export default {
  id: 'lists',
  name: 'القوائم',
  description: 'قوائم سريعة تعلّم عليها.',
  details: 'قائمة لكل شيء: ما تجهزه لعرض، أو ما تحتاجه في رحلة عمل، أو أسماء تتصل بها.',
  color: '#4F6F9E',
  family: 'blue',
  Icon: ListsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  group: 'basics',
  order: 8,
}

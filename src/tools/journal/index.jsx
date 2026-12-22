import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function JournalLine(props) {
  return (
    <Svg {...props}>
      <path d="M6 3.500h12.500v17H6a1.500 1.500 0 0 1-1.500-1.500V5A1.500 1.500 0 0 1 6 3.500zM8.500 3.500v17M11.500 8h4M11.500 12h4" />
    </Svg>
  )
}

export default {
  id: 'journal',
  name: 'اليوميات',
  description: 'ما حدث في عملك اليوم.',
  details: 'صفحة لكل يوم تكتب فيها ما عملته وما لاحظته، وترجع إليها متى احتجت.',
  color: '#6E7A35',
  family: 'green',
  Icon: JournalLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'review',
  order: 17,
}

import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function JournalLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="4" y="2.5" width="16" height="19" rx="2.6" />
      <path className="cut-line" d="M16.6 2.5v19" strokeWidth="1.4" />
      <path className="mark" d="M7 2.5h4.4v7.6l-2.2-1.8L7 10.1z" />
    </SolidSvg>
  )
}

export default {
  id: 'journal',
  name: 'اليوميات',
  description: 'اكتب ما حدث في عملك اليوم.',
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
  addLabel: 'اكتب عن يومك',
  group: 'review',
  order: 17,
}
